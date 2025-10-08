import { OrderType, TokenMetadata } from "@shotgun/types/execution"

export type LimitOrderRowData = {
  order_id: string // Not displayed but used for cancelling
  created_timestamp: number
  wallet_address: string
  asset: TokenMetadata | undefined
  type: OrderType
  amount: string
  price: string
}

export type TokenMetadataResponse = {
  tokens: Record<
    string,
    { name: string; denom: string; image: string; decimals: number; token_address: string }
  >
}
