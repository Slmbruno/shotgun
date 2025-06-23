import { BlockchainRes } from "@shotgun/types/execution"
import handleApiResponse from "@shotgun/utils/api"
import { TradingPresetSettings } from "@shotgun/zustand/useSettingsStore"

export type SwapArgs = {
  wallet_address: string
  from_token: string
  to_token: string
  amount: number
  preset: TradingPresetSettings
}

export type SwapResponse = {
  transaction_hash: string
  blockchain_res: BlockchainRes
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

export async function executeSwap(args: SwapArgs, config: SwapConfig): Promise<SwapResponse> {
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

  return handleApiResponse<SwapResponse>(res)
}
