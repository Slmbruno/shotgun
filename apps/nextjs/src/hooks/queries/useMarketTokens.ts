import { useQuery } from "@tanstack/react-query"

import { MarketToken } from "@shotgun/types"
import handleApiResponse from "@shotgun/utils/api"

import { queryKeys } from "../../constants/queryKeys"
import { apiBaseUrl } from "../useCurrenciesApi"

const useMarketTokens = () => {
  return useQuery<Record<string, MarketToken>>({
    queryKey: queryKeys.marketTokens,
    queryFn: async () => {
      const url = new URL(`${apiBaseUrl}/tokens/market`)

      const res = await fetch(url.toString())

      return handleApiResponse(res)
    },
    staleTime: Infinity,
  })
}

export default useMarketTokens
