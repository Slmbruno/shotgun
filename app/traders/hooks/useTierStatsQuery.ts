import { useQuery } from '@tanstack/react-query'

import { Tier, TraderStats } from '../../../types'
import { ProtocolKeys } from '../../../constants/protocols'
import { queryKeys } from '../../../constants/queryKeys'
import { apiBaseUrl } from '../../../hooks/useCurrenciesApi'

const useTierStatsQuery = (traderAddress: string, protocol: ProtocolKeys | null, tier: Tier) => {
  return useQuery<TraderStats>({
    queryKey: queryKeys.traderTierStats(traderAddress, tier, protocol),
    queryFn: async () => {
      const url = new URL(`${apiBaseUrl}/traders/${traderAddress}/tier_stats`)

      if (protocol) {
        url.searchParams.append('protocol', protocol)
      }

      url.searchParams.append('tier', tier)

      const res = await fetch(url.toString())

      if (!res.ok) {
        return null
      }

      return res.json()
    },
  })
}

export default useTierStatsQuery
