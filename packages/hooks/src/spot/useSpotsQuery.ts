import { useQuery } from "@tanstack/react-query"

import { Filter } from "@shotgun/constants/filters"
import { SortDir, Tier } from "@shotgun/types"
import { ChainKeys } from "@shotgun/types/chains"
import { Spot } from "@shotgun/types/spot"
import handleApiResponse from "@shotgun/utils/api"

import { queryKeys } from "./queryKeys"

export type SpotQueryArgs = {
  chain: ChainKeys
  limit: number
  offset: number
  tier: Tier
  sortBy: string
  sortDir: SortDir
  filters: Filter[]
  traderAddresses?: string[]
}

const useSpotsQuery = (baseUrl: string, args: SpotQueryArgs) => {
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

      const res = await fetch(url.toString(), {
        method: "POST",
        headers: {
          accept: "application/json",
          "Content-Type": "application/json",
        },
        // body: JSON.stringify(
        // args.filters.reduce((acc, entry) => {
        //   acc.push({
        //     filter: entry.filter,
        //     symbol: entry.symbol,
        //     type: entry.type,
        //     value: entry.value,
        //   })
        //   return acc
        // }, [] as Filter[])

        // ),
      })

      return handleApiResponse(res)
    },
  })
}

export default useSpotsQuery
