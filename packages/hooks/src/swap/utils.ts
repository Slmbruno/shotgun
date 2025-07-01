import { TradingPresetSettings } from "@shotgun/zustand/useSettingsStore"

export type SwapArgs = {
  wallet_address: string
  from_token: string
  to_token: string
  amount: number
  preset: TradingPresetSettings
}

export type SwapConfig = {
  baseUrl: string
  authToken: string
  antiMEV: boolean
  bribe: number
  slippage: number
  prioFee: number
  autoFee: boolean
  maxFee?: number
}

const SOL_TOKEN_DECIMALS = 9

export async function getComputedPrioFee(config: SwapConfig): Promise<number> {
  let computedPrioFee = config.prioFee * 10 ** 9

  if (config.autoFee) {
    const res = await fetch(`${config.baseUrl}/transactions/recommended_fee`, {
      headers: {
        accept: "application/json",
        "Content-Type": "application/json",
        Authorization: `Bearer ${config.authToken}`,
      },
    })

    const data = (await res.json()) as { recommended_medium_fee: number }

    const recommendedFee = data.recommended_medium_fee

    const maxFeeConverted = config.maxFee ? config.maxFee * 10 ** 9 : undefined

    if (!maxFeeConverted || recommendedFee < maxFeeConverted) {
      computedPrioFee = recommendedFee
    } else {
      computedPrioFee = maxFeeConverted
    }
  }

  return computedPrioFee
}

export async function executeSwap(args: SwapArgs, config: SwapConfig): Promise<void> {
  const url = new URL(`${config.baseUrl}/users/me/swap`)

  url.searchParams.set("wallet_address", args.wallet_address)
  url.searchParams.set("from_token", args.from_token)
  url.searchParams.set("to_token", args.to_token)
  url.searchParams.set("amount", args.amount.toString())
  url.searchParams.set("max_slippage_decimal", (config.slippage / 100).toString())

  const computedPrioFee = await getComputedPrioFee(config)
  const isbloxroute = config.bribe >= 0.001 && !config.antiMEV

  const res = await fetch(url.toString(), {
    method: "POST",
    headers: {
      accept: "application/json",
      "Content-Type": "application/json",
      Authorization: `Bearer ${config.authToken}`,
    },
    body: JSON.stringify({
      gas_price: computedPrioFee * 10 ** SOL_TOKEN_DECIMALS,
      gas_limit: 0,
      // blochash:"string"
      use_jito: config.antiMEV,
      jito_bribe: config.bribe * 10 ** SOL_TOKEN_DECIMALS,
      use_bloxroute: isbloxroute,
      bloxroute_bribe: isbloxroute ? config.bribe * 10 ** SOL_TOKEN_DECIMALS : 0,
      // use_tpu_client:false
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

  try {
    while (true) {
      const { done, value } = await reader.read()

      if (done) break

      buffer += decoder.decode(value, { stream: true })
    }

    if (buffer.trim()) {
      try {
        const jsonObjects = buffer.split("}{").map((obj, index, array) => {
          if (index === 0) return obj + "}"
          if (index === array.length - 1) return "{" + obj
          return "{" + obj + "}"
        })

        jsonObjects.forEach((jsonStr) => {
          try {
            const data = JSON.parse(jsonStr) as { message: string } | { status: string }

            if (typeof data === "object" && "message" in data) {
              return data as { message: string }
            }
            if (typeof data === "object" && "status" in data) {
              return data as { status: string }
            }
          } catch (parseError) {
            alert(`Failed to parse JSON object: ${jsonStr} `)
            console.log("Failed to parse JSON object:", jsonStr, parseError)
          }
        })
      } catch {
        alert("Invalid JSON in response")
        throw new Error("Invalid JSON in response")
      }
    }
  } catch (error) {
    console.log("Failed to parse JSON object:", error)
  } finally {
    reader.releaseLock()
  }
}
