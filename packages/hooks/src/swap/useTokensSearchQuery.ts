import { useQuery } from "@tanstack/react-query"

import { ExecutionToken } from "@shotgun/types/execution"
import { SwapToken } from "@shotgun/types/swap"
import { useAccountStore } from "@shotgun/zustand"

import { queryKeys } from "../execution/queryKeys"

const useTokensSearchQuery = (baseUrl: string, search: string, page: number) => {
  const authToken = useAccountStore((s) => s.authToken)

  return useQuery<SwapToken[]>({
    queryKey: queryKeys.getTokensSearch(search),
    queryFn: async () => {
      const url = new URL(`${baseUrl}/tokens/search?query=${search}&page=${page}`)

      const res = await fetch(url.toString(), {
        headers: {
          accept: "application/json",
          "Content-Type": "application/json",
          Authorization: `Bearer ${authToken}`,
        },
      })

      const data = (await res.json()) as ExecutionToken[]

      return data.map((token) => ({
        address: token.metadata.address,
        name: token.metadata.name,
        denom: token.metadata.denom,
        image: decodeURIComponent(token.metadata.image),
        price: token.price_data.price,
        amount: 0,
        price_change_24h: null,
        decimals: token.metadata.decimals,
      }))
    },
    enabled: !!authToken && search.length > 0,
  })
}

export default useTokensSearchQuery
