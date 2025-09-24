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

export type TokenMetadata = {
  address: string
  decimals: number | null
  chain: string
  name: string
  denom: string
  image: string
}

type TokenPriceData = {
  price: number
  market_cap: number | null
  price_change_24h: number
  price_change_7d: number
  price_change_30d: number
}

export type ExecutionToken = {
  metadata: TokenMetadata
  price_data: TokenPriceData
  socials: null
}

export type ExecutionSettings = {
  prio_fee: number | null
  compute_units_budget: number | null
  blockhash: string | null
  use_jito: boolean
  bribe: number | null
}
