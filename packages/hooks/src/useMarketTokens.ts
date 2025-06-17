import { useQuery } from "@tanstack/react-query"

import { PerpToken } from "@shotgun/types/perps"
import { PerpsProtocolKeys } from "@shotgun/types/protocols"
import handleApiResponse from "@shotgun/utils/api"

import { queryKeys } from "./queryKeys"

const useMarketTokens = (baseUrl: string, protocol: PerpsProtocolKeys) => {
  return useQuery<Record<string, PerpToken>>({
    queryKey: queryKeys.marketTokens,
    queryFn: async () => {
      const url = new URL(`${baseUrl}/tokens/market`)

      url.searchParams.set("protocol", protocol)

      const res = await fetch(url.toString())

      return handleApiResponse(res)
    },
    staleTime: Infinity,
  })
}

export default useMarketTokens
