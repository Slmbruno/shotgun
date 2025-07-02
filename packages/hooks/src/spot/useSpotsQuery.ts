import { useQuery, UseQueryOptions } from "@tanstack/react-query"

import { SortDir, SpotTier } from "@shotgun/types"
import { ChainKeys } from "@shotgun/types/chains"
import { Filters } from "@shotgun/types/filters"
import { Spot, SpotFilterKey } from "@shotgun/types/spot"
import handleApiResponse from "@shotgun/utils/api"

import { queryKeys } from "./queryKeys"

export type SpotQueryArgs = {
  chain: ChainKeys
  limit: number
  offset: number
  tier: SpotTier
  sortBy: string
  sortDir: SortDir
  filters: Filters<SpotFilterKey>
  traderAddresses?: string[]
  topTraders?: boolean
}

const useSpotsQuery = (
  baseUrl: string,
  args: SpotQueryArgs,
  queryOptions?: Partial<UseQueryOptions<{ response: Spot[]; total: number }>>
) => {
  return useQuery<{ response: Spot[]; total: number }>({
    queryKey: queryKeys.spot(args),
    queryFn: async () => {
      const url = new URL(`${baseUrl}/spot/stats`)

      url.searchParams.append("chain", args.chain)
      url.searchParams.append("tier", args.tier)
      url.searchParams.append("limit", args.limit.toString())
      url.searchParams.append("offset", args.offset.toString())
      url.searchParams.append("sort_direction", args.sortDir)
      args.sortBy && url.searchParams.append("sort_by", args.sortBy)

      if (args.traderAddresses && args.traderAddresses.length > 0) {
        args.traderAddresses.forEach((address) =>
          url.searchParams.append("traders_address_list", address)
        )
      }

      args.topTraders && url.searchParams.append("top_traders_only", args.topTraders.toString())

      const res = await fetch(url.toString(), {
        method: "POST",
        headers: {
          accept: "application/json",
          "Content-Type": "application/json",
        },
        body: JSON.stringify(Object.values(args.filters).filter((filter) => filter.isActive)),
      })

      return handleApiResponse(res)
    },
    ...queryOptions,
  })
}

export default useSpotsQuery
