export type BlockchainRes = {
  id: number
  jsonrpc: string
  result: {
    context: {
      slot: number
      apiVersion: string
    }
    value: [
      {
        slot: number
        confirmations: number
        status: {
          Ok: null | string
        }
        err: null | string
        confirmationStatus: "confirmed" | "finalized" | "processed"
      },
    ]
  }
}

type CoingeckoData = {
  fdv: number
  x_username: string
  market_cap: number
  homepage_link: string
  price_change_1d: number
  price_change_7d: number
  price_change_30d: number
}

export type ExecutionToken = {
  name: string
  denom: string
  address: string | null
  price: number | null
  coingecko_id: string | null
  total_supply: number
  coingecko_data: CoingeckoData | null
}
