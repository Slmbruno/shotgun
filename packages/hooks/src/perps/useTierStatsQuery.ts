import { useQuery, UseQueryOptions } from "@tanstack/react-query"

import { Tier, TraderStats } from "@shotgun/types"
import { ProtocolKeys } from "@shotgun/types/protocols"
import handleApiResponse from "@shotgun/utils/api"

import { queryKeys } from "./queryKeys"

export type TierStatsQueryArgs = {
  address: string
  tier: Tier
  protocol: ProtocolKeys | null
}

const useTierStatsQuery = (
  baseUrl: string,
  args: TierStatsQueryArgs,
  queryOptions?: Partial<UseQueryOptions<TraderStats>>
) => {
  return useQuery<TraderStats>({
    queryKey: queryKeys.tierStats(args),
    queryFn: async () => {
      const url = new URL(`${baseUrl}/traders/${args.address}/tier_stats`)

      args.protocol && url.searchParams.append("protocol", args.protocol)
      url.searchParams.append("tier", args.tier)

      const res = await fetch(url.toString())

      return handleApiResponse(res)
    },
    enabled: !!args.address,
    ...queryOptions,
  })
}

export default useTierStatsQuery
