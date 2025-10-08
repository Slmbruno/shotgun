import { fetchRecommendedBribe } from "node_modules/@shotgun/hooks/src/swap/useGetRecommendedBribeQuery"
import { fetchRecommendedFee } from "node_modules/@shotgun/hooks/src/swap/useGetRecommendedFeeQuery"

import { ExecutionSettings, SwapArgs, TradingPresetSettings } from "@shotgun/types/execution"
import { WSOL_ADDRESS } from "@shotgun/types/solana"

export type SwapConfig = {
  baseUrl: string
  authToken: string
} & TradingPresetSettings

export type SwapResult = {
  result: "success" | "failed"
  hash: string | null
  wallet_address: string
  error?: string
}

const SOL_TOKEN_DECIMALS = 10 ** 9

export async function getAutoFees(config: SwapConfig): Promise<{ prioFee: bigint; bribe: bigint }> {
  const bribe = BigInt(Math.floor(Number(config.bribe) * SOL_TOKEN_DECIMALS))
  const prioFee = BigInt(Math.floor(Number(config.prioFee) * SOL_TOKEN_DECIMALS))

  if (!config.autoFee) return { prioFee, bribe }

  const feeRes = await fetchRecommendedFee(config.baseUrl, config.authToken)
  const bribeRes = await fetchRecommendedBribe(config.baseUrl, config.authToken)

  const feeData = (await feeRes.json()) as { recommended_optimal_fee: number }
  const bribeData = (await bribeRes.json()) as { recommended_medium_bribe: number }

  const maxFee = config.maxFee ? Number(config.maxFee) * SOL_TOKEN_DECIMALS : undefined
  if (!maxFee) return { prioFee, bribe }

  const totalFee = feeData.recommended_optimal_fee + bribeData.recommended_medium_bribe

  if (totalFee < maxFee) {
    return {
      prioFee: BigInt(Math.floor(feeData.recommended_optimal_fee)),
      bribe: BigInt(Math.floor(bribeData.recommended_medium_bribe)),
    }
  }

  const prioFeeRatio = feeData.recommended_optimal_fee / totalFee
  const bribeRatio = bribeData.recommended_medium_bribe / totalFee

  return {
    prioFee: BigInt(Math.floor(prioFeeRatio * maxFee)),
    bribe: BigInt(Math.floor(bribeRatio * maxFee)),
  }
}

export async function executeSwap(args: SwapArgs, config: SwapConfig): Promise<SwapResult> {
  const url = new URL(`${config.baseUrl}/users/me/swap`)

  const toToken = args.to_token.includes("So1111111111") ? WSOL_ADDRESS : args.to_token
  const fromToken = args.from_token.includes("So1111111111") ? WSOL_ADDRESS : args.from_token

  url.searchParams.set("wallet_address", args.wallet_address)
  url.searchParams.set("from_token", fromToken)
  url.searchParams.set("to_token", toToken)
  url.searchParams.set("amount", args.amountWithDecimals.toString())
  url.searchParams.set("max_slippage_decimal", (Number(config.slippage) / 100).toString())
  url.searchParams.set("close_wsol_account_before_swap", args.useWSol ? "true" : "false")

  const { bribe, prioFee } = await getAutoFees(config)

  const executionSettings: ExecutionSettings = {
    prio_fee: Number(prioFee),
    use_jito: config.antiMEV,
    bribe: Number(bribe),
    compute_units_budget: null,
    blockhash: null,
  }

  let txHash: string | null = null
  let lastError: string | undefined

  try {
    const res = await fetch(url.toString(), {
      method: "POST",
      headers: {
        accept: "application/json",
        "Content-Type": "application/json",
        Authorization: `Bearer ${config.authToken}`,
      },
      body: JSON.stringify(executionSettings),
    })

    if (!res.ok) {
      const errorData = (await res.json()) as { error?: string }

      throw new Error(errorData.error || "Swap failed")
    }

    if (!res.body) {
      throw new Error("No response body")
    }

    const reader = res.body.getReader()
    const decoder = new TextDecoder()
    let buffer = ""

    try {
      while (true) {
        const { done, value } = await reader.read()
        if (done) break
        buffer += decoder.decode(value, { stream: true })
      }

      if (buffer.trim()) {
        const lines = buffer
          .split("\n")
          .map((l) => l.trim())
          .filter(Boolean)

        for (const jsonStr of lines) {
          try {
            const data = JSON.parse(jsonStr) as
              | { message: string }
              | { tx_hash: string }
              | { error: string }
              | { error_type: string }

            if ("error" in data) {
              lastError = data.error
              txHash = null
              continue
            }

            if ("tx_hash" in data) {
              txHash = data.tx_hash
              continue
            }

            if ("message" in data) {
              const message = data.message
              if (!message.includes("submitted")) {
                lastError = message
                txHash = null
                continue
              }
            }
          } catch {
            throw new Error("Invalid message")
          }
        }
      }
    } finally {
      reader.releaseLock()
    }
  } catch (e) {
    lastError = e instanceof Error ? e.message : "Unexpected error"
    return { result: "failed", hash: null, wallet_address: args.wallet_address, error: lastError }
  }

  if (txHash) return { result: "success", hash: txHash, wallet_address: args.wallet_address }

  return {
    result: "failed",
    hash: null,
    wallet_address: args.wallet_address,
    error: lastError ?? "Swap failed",
  }
}
