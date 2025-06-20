export type SwapToken = {
  address: string
  name: string
  denom: string
  image: string | undefined
  price: number | null
  amount: number | null
  price_change_24h: number | null
  decimals: number
}
