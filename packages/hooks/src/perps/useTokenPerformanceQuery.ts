import { useQuery, UseQueryOptions } from "@tanstack/react-query"

import { SortDir } from "@shotgun/types"
import { TokenPerformance } from "@shotgun/types/perps"
import { PerpsProtocolKeys } from "@shotgun/types/protocols"
import handleApiResponse from "@shotgun/utils/api"

type TokenPerformanceQueryArgs = {
  protocol: PerpsProtocolKeys
  sort_by: "pnl" | "roi" | "avg_volume" | "avg_leverage" | "trade_count"
  sort_direction: SortDir
  limit: number
  address: string
}

const useTokenPerformanceQuery = (
  baseUrl: string,
  args: TokenPerformanceQueryArgs,
  options?: Partial<UseQueryOptions<TokenPerformance[]>>
) => {
  return useQuery<TokenPerformance[]>({
    queryKey: ["token-performance", args],
    queryFn: async () => {
      const url = new URL(`${baseUrl}/traders/${args.address}/token_performance`)

      url.searchParams.append("protocol", args.protocol)
      url.searchParams.append("sort_by", args.sort_by)
      url.searchParams.append("sort_direction", args.sort_direction)
      url.searchParams.append("limit", args.limit.toString())

      const res = await fetch(url.toString())

      return handleApiResponse(res)
    },
    ...options,
    enabled: !!args.address && options?.enabled !== false,
  })
}

export default useTokenPerformanceQuery
