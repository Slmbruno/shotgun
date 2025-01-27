import { useQuery, UseQueryOptions } from "@tanstack/react-query"

import { Filter } from "@shotgun/constants/filters"
import { ProtocolKeys } from "@shotgun/constants/protocols"
import { Pagination, SortDir, StatsKeys, Tier, TraderStats } from "@shotgun/types"
import handleApiResponse from "@shotgun/utils/api"
import { useSettingsStore } from "@shotgun/zustand"

import { apiBaseUrl } from "../useCurrenciesApi"
import { queryKeys } from "./queryKeys"

interface ApiResponse {
  response: TraderStats[]
  total: number
  pagination: Pagination
  has_next: boolean
}

type QueryArgs = {
  tier: Tier
  page: number
  limit: number
  offset: number
  sortBy: StatsKeys | null
  sortDir: SortDir
  filters: Filter[]
  protocols: ProtocolKeys[]
  hasOpenTrade?: boolean
  traderAddresses?: string[]
}

const useTradersQuery = (args: QueryArgs, queryOptions?: Partial<UseQueryOptions<ApiResponse>>) => {
  const pagination = useSettingsStore((s) => s.pagination)
  const { setPagination } = useSettingsStore((s) => s.actions)

  return useQuery<ApiResponse>({
    queryKey: queryKeys.traders(
      args.tier,
      args.sortBy,
      args.sortDir,
      args.offset,
      args.limit,
      args.protocols,
      args.filters,
      args.traderAddresses,
      args.hasOpenTrade
    ),
    queryFn: async () => {
      const url = new URL(`${apiBaseUrl}/traders/tier_stats`)

      url.searchParams.append("tier", args.tier)
      url.searchParams.append("sort_direction", args.sortDir)
      url.searchParams.append("limit", args.limit.toString())
      args.protocols.forEach((protocol) => url.searchParams.append("protocols", protocol))

      args.sortBy && url.searchParams.append("sort_by", args.sortBy)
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
          stats_filters: args.filters,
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
