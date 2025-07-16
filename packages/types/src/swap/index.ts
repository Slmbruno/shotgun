export type SwapToken = {
  address: string
  name: string
  denom: string | null
  image: string | undefined
  price: number | null
  amount: number | null
  price_change_24h: number | null
  decimals: number
  holders: number | null
}
