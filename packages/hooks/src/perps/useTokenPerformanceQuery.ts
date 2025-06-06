import { useQuery } from "@tanstack/react-query"

import { SortDir } from "@shotgun/types"
import { TokenPerformance } from "@shotgun/types/perps"
import { ProtocolKeys } from "@shotgun/types/protocols"
import handleApiResponse from "@shotgun/utils/api"

type TokenPerformanceQueryArgs = {
  protocol: ProtocolKeys | null
  sort_by: "pnl" | "roi" | "avg_volume" | "avg_leverage" | "trade_count"
  sort_direction: SortDir
  limit: number
  address: string
}

const useTokenPerformanceQuery = (baseUrl: string, args: TokenPerformanceQueryArgs) => {
  return useQuery<TokenPerformance[]>({
    queryKey: ["token-performance", args],
    queryFn: async () => {
      const url = new URL(`${baseUrl}/traders/${args.address}/token_performance`)

      if (args.protocol) {
        url.searchParams.append("protocol", args.protocol)
      }
      url.searchParams.append("sort_by", args.sort_by)
      url.searchParams.append("sort_direction", args.sort_direction)
      url.searchParams.append("limit", args.limit.toString())

      const res = await fetch(url.toString())

      return handleApiResponse(res)
    },
    enabled: !!args.address,
  })
}

export default useTokenPerformanceQuery
