import { useQuery } from "@tanstack/react-query"

import { TokenInfo } from "@shotgun/types/trending"
import handleApiResponse from "@shotgun/utils/api"

const useSpotSearchQuery = (baseUrl: string, query: string) => {
  return useQuery({
    queryKey: ["spot-search", query],
    queryFn: async () => {
      const url = new URL(`${baseUrl}/tokens/search`)

      url.searchParams.append("query", query)
      // url.searchParams.append("sort_by", "market_cap_usd")

      const res = await fetch(url.toString())

      return handleApiResponse<TokenInfo[]>(res)
    },
    enabled: query !== "",
  })
}

export default useSpotSearchQuery
