import { ExecutionSettings, SwapArgs, TradingPresetSettings } from "@shotgun/types/execution"
import { SOLANA_DECIMALS, WSOL_ADDRESS } from "@shotgun/types/solana"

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

function toBigInt(value: string) {
  return Math.floor(Number(value) * 10 ** SOLANA_DECIMALS)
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
  url.searchParams.set("close_wsol_account_before_swap", args.useWSolBalance ? "true" : "false")

  const prioFeeMult = config.autoFee ? 0.8 : 1
  const bribeFeeMult = config.autoFee ? 0.2 : 1

  const executionSettings: ExecutionSettings = {
    use_jito: config.antiMEV,
    prio_fee: {
      auto_fee: config.autoFee,
      fee: toBigInt(config.prioFee),
      max_fee: toBigInt(String(Number(config.maxFee))) * prioFeeMult,
    },
    bribe: {
      auto_fee: config.autoFee,
      fee: toBigInt(config.bribe),
      max_fee: toBigInt(String(Number(config.maxFee))) * bribeFeeMult,
    },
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
