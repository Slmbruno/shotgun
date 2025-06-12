import { useQuery } from "@tanstack/react-query"

import handleApiResponse from "@shotgun/utils/api"
import { useAccountStore } from "@shotgun/zustand"

import { queryKeys } from "../execution/queryKeys"

const useGetTokenPriceQuery = (baseUrl: string, address: string) => {
  const authToken = useAccountStore((s) => s.authToken)

  return useQuery<{
    price: number
    market_cap: number
    price_change_24h: number
    price_change_7d: number
    price_change_30d: number
  }>({
    queryKey: queryKeys.getTokenPrice(address),
    queryFn: async () => {
      const url = new URL(`${baseUrl}/price/${address}`)

      const res = await fetch(url.toString(), {
        headers: {
          accept: "application/json",
          "Content-Type": "application/json",
          Authorization: `Bearer ${authToken}`,
        },
      })

      return handleApiResponse(res)
    },
    enabled: !!authToken && !!address,
  })
}

export default useGetTokenPriceQuery
