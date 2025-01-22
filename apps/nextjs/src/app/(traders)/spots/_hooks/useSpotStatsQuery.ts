import { useQuery } from "@tanstack/react-query"

import { ChainKeys } from "@shotgun/constants/chains"
import { SortDir, StatsKeys } from "@shotgun/types"
import handleApiResponse from "@shotgun/utils/api"

import { Filter } from "../../../../constants/filters"
import { queryKeys } from "../queryKeys"
import { Spot } from "../types"
import { spotApiBaseUrl } from "./useSpotAddressStatsQuery"

export type SpotQueryArgs = {
  chain: ChainKeys
  limit: number
  offset: number
  sortBy: StatsKeys | null
  sortDir: SortDir
  filters: Filter[]
}

const useSpotStatsQuery = (args: SpotQueryArgs) => {
  return useQuery<Spot[]>({
    queryKey: queryKeys.spots(args),
    queryFn: async () => {
      const url = new URL(`${spotApiBaseUrl}/spot/stats`)

      url.searchParams.append("chain", args.chain)
      url.searchParams.append("limit", args.limit.toString())
      url.searchParams.append("offset", args.offset.toString())
      url.searchParams.append("sort_direction", args.sortDir)
      args.sortBy && url.searchParams.append("sort_by", args.sortBy)

      const res = await fetch(url.toString(), {
        method: "POST",
        headers: {
          accept: "application/json",
          "Content-Type": "application/json",
        },
        body: JSON.stringify(args.filters),
      })

      return handleApiResponse(res)
    },
  })
}

export default useSpotStatsQuery
