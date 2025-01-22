import { useQuery } from "@tanstack/react-query"

import { apiBaseUrl } from "~/hooks/useCurrenciesApi"

import { ProtocolKeys } from "@shotgun/constants/protocols"
import { Tier, TraderStats } from "@shotgun/types"
import handleApiResponse from "@shotgun/utils/api"

import { queryKeys } from "./queryKeys"

const useTierStatsQuery = (traderAddress: string, protocol: ProtocolKeys | null, tier: Tier) => {
  return useQuery<TraderStats>({
    queryKey: queryKeys.traderTierStats(traderAddress, tier, protocol),
    queryFn: async () => {
      const url = new URL(`${apiBaseUrl}/traders/${traderAddress}/tier_stats`)

      if (protocol) {
        url.searchParams.append("protocol", protocol)
      }

      url.searchParams.append("tier", tier)

      const res = await fetch(url.toString())

      return handleApiResponse(res)
    },
  })
}

export default useTierStatsQuery
