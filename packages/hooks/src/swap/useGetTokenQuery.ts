import { useQuery } from "@tanstack/react-query"

import handleApiResponse from "@shotgun/utils/api"
import { useAccountStore } from "@shotgun/zustand"

type TokenMetadata = {
  address: string
  decimals: number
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

const useGetTokenQuery = (baseUrl: string, tokenAddress: string) => {
  const authToken = useAccountStore((s) => s.authToken)

  return useQuery<{ metadata: TokenMetadata; price_data: TokenPriceData; socials: null }>({
    queryKey: ["token", tokenAddress],
    queryFn: async () => {
      const url = new URL(`${baseUrl}/tokens/${tokenAddress}`)

      const res = await fetch(url.toString(), {
        headers: {
          accept: "application/json",
          "Content-Type": "application/json",
          Authorization: `Bearer ${authToken}`,
        },
      })

      return handleApiResponse(res)
    },
    enabled: !!authToken && tokenAddress !== "",
  })
}

export default useGetTokenQuery
