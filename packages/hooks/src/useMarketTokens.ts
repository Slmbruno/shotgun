import { useQuery } from "@tanstack/react-query"

import { PerpToken } from "@shotgun/types/perps"
import handleApiResponse from "@shotgun/utils/api"

import { queryKeys } from "./queryKeys"

const useMarketTokens = (baseUrl: string) => {
  return useQuery<Record<string, PerpToken>>({
    queryKey: queryKeys.marketTokens,
    queryFn: async () => {
      const url = new URL(`${baseUrl}/tokens/market`)

      const res = await fetch(url.toString())

      return handleApiResponse(res)
    },
    staleTime: Infinity,
  })
}

export default useMarketTokens
