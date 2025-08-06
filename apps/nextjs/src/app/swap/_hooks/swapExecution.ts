import { fetchRecommendedBribe } from "node_modules/@shotgun/hooks/src/swap/useGetRecommendedBribeQuery"
import { fetchRecommendedFee } from "node_modules/@shotgun/hooks/src/swap/useGetRecommendedFeeQuery"

import { txFailedToaster } from "../_components/SwapToaster"

import { TradingPresetSettings } from "@shotgun/zustand/useSettingsStore"

export type SwapArgs = {
  wallet_address: string
  from_token: string
  to_token: string
  amountWithDecimals: bigint
  useWSol: boolean | null
  preset: TradingPresetSettings
}

export type SwapConfig = {
  baseUrl: string
  authToken: string
} & TradingPresetSettings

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

  // Split maxFee proportionally between prioFee and bribe
  const prioFeeRatio = feeData.recommended_optimal_fee / totalFee
  const bribeRatio = bribeData.recommended_medium_bribe / totalFee

  return {
    prioFee: BigInt(Math.floor(prioFeeRatio * maxFee)),
    bribe: BigInt(Math.floor(bribeRatio * maxFee)),
  }
}

export async function executeSwap(
  args: SwapArgs,
  config: SwapConfig
): Promise<{ hash: string | null; wallet_address: string }> {
  const url = new URL(`${config.baseUrl}/users/me/swap`)

  url.searchParams.set("wallet_address", args.wallet_address)
  url.searchParams.set("from_token", args.from_token)
  url.searchParams.set("to_token", args.to_token)
  url.searchParams.set("amount", args.amountWithDecimals.toString())
  url.searchParams.set("max_slippage_decimal", (Number(config.slippage) / 100).toString())
  url.searchParams.set("close_wsol_account_before_swap", args.useWSol ? "true" : "false")

  const { bribe, prioFee } = await getAutoFees(config)

  const isbloxroute = Number(config.bribe) >= 0.001 && !config.antiMEV

  const res = await fetch(url.toString(), {
    method: "POST",
    headers: {
      accept: "application/json",
      "Content-Type": "application/json",
      Authorization: `Bearer ${config.authToken}`,
    },
    body: JSON.stringify({
      gas_price: Number(prioFee),
      gas_limit: 0,
      use_jito: config.antiMEV,
      jito_bribe: config.antiMEV ? Number(bribe) : 0,
      use_bloxroute: isbloxroute,
      bloxroute_bribe: isbloxroute ? Number(bribe) : 0,
    }),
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
  let txHash: string | null = null

  try {
    while (true) {
      const { done, value } = await reader.read()

      if (done) break

      buffer += decoder.decode(value, { stream: true })
    }

    console.log("buffer", buffer)
    if (buffer.trim()) {
      try {
        const jsonObjects = buffer
          .split("\n")
          .filter((line) => line.trim())
          .map((line) => line.trim())

        console.log("jsonObjects", jsonObjects)
        jsonObjects.forEach((jsonStr) => {
          console.log("jsonStr", jsonStr)
          try {
            const data = JSON.parse(jsonStr) as
              | { message: string }
              | { tx_hash: string }
              | { error: string }
              | { error_type: string }

            if ("error" in data) {
              txFailedToaster(txHash!, data.error)
              txHash = null
              return
            }

            if ("tx_hash" in data) {
              txHash = data.tx_hash
              console.log("isValid")
              return
            }

            if (!("message" in data)) {
              throw new Error("Invalid JSON in response")
            }

            const message = data.message

            if (!message.includes("submitted")) {
              txFailedToaster(txHash!, message)
              txHash = null
              return
            }
          } catch (parseError) {
            console.log("Failed to parse JSON object:", jsonStr, parseError)
          }
        })
      } catch {
        alert("Invalid JSON in response")
        throw new Error("Invalid JSON in response")
      }
    }
  } catch (error) {
    console.log("error", error)
  } finally {
    reader.releaseLock()
  }

  return { hash: txHash, wallet_address: args.wallet_address }
}
