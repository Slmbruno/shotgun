import { useQuery } from "@tanstack/react-query"

import { Tier, TraderStats } from "~/app/types"
import { ProtocolKeys } from "~/constants/protocols"
import { queryKeys } from "./queryKeys"
import { apiBaseUrl } from "./useCurrenciesApi"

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

      if (!res.ok) {
        return null
      }

      return res.json()
    },
  })
}

export default useTierStatsQuery
