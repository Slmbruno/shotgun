import { useQuery, UseQueryOptions } from "@tanstack/react-query"

import { Pagination, SortDir, Tier, TraderStats } from "@shotgun/types"
import { Filters } from "@shotgun/types/filters"
import { PerpsFilterKey } from "@shotgun/types/perps"
import { ProtocolKeys } from "@shotgun/types/protocols"
import handleApiResponse from "@shotgun/utils/api"
import { usePerpsStore } from "@shotgun/zustand"

import { queryKeys } from "./queryKeys"

interface ApiResponse {
  response: TraderStats[]
  total: number
  pagination: Pagination
  has_next: boolean
}

export type TradersQueryArgs = {
  tier: Tier
  page: number
  limit: number
  offset: number
  sortBy: string // StatsKeys
  sortDir: SortDir
  filters: Filters<PerpsFilterKey>
  protocols: ProtocolKeys[]
  hasOpenTrade?: boolean
  traderAddresses?: string[]
}

const useTradersQuery = (
  baseUrl: string,
  args: TradersQueryArgs,
  queryOptions?: Partial<UseQueryOptions<ApiResponse>>
) => {
  const pagination = usePerpsStore((s) => s.pagination)
  const { setPagination } = usePerpsStore((s) => s.actions)

  return useQuery<ApiResponse>({
    queryKey: queryKeys.traders(args),
    queryFn: async () => {
      const url = new URL(`${baseUrl}/traders/tier_stats`)

      url.searchParams.append("tier", args.tier)
      url.searchParams.append("sort_direction", args.sortDir)
      url.searchParams.append("limit", args.limit.toString())
      url.searchParams.append("sort_by", args.sortBy)

      args.protocols.forEach((protocol) => url.searchParams.append("protocols", protocol))

      args.hasOpenTrade && url.searchParams.append("has_open_trade", args.hasOpenTrade.toString())

      if (args.traderAddresses && args.traderAddresses.length > 0) {
        args.traderAddresses.forEach((address) =>
          url.searchParams.append("traders_address_list", address)
        )
      }

      const res = await fetch(`${url.toString()}`, {
        method: "POST",
        headers: {
          accept: "application/json",
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          stats_filters: Object.values(args.filters).filter((filter) => filter.isActive),
          pagination: pagination[args.page],
        }),
      })

      return handleApiResponse<ApiResponse>(res).then((data) => {
        if (data.has_next && !pagination[args.page + 1]) {
          setPagination(data.pagination)
        }

        return data
      })
    },
    ...queryOptions,
  })
}

export default useTradersQuery
