import { useQuery } from "@tanstack/react-query"

import handleApiResponse from "~/utils/api"
import { queryKeys } from "../../constants/queryKeys"
import { MarketToken } from "../../types"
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
