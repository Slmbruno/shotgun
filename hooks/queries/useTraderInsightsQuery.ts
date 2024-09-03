import { useQuery } from '@tanstack/react-query'

import handleApiResponse from '../../utils/api'
import { apiBaseUrl } from '../useCurrenciesApi'
import { queryKeys } from '../../constants/queryKeys'
import { ProtocolKeys } from '../../constants/markets'
import { Tier, TraderInsights } from '../../types'
import { Filter } from '../../constants/filters'

const useTraderInsightsQuery = (tier: Tier, protocols: ProtocolKeys[], filters: Filter[]) => {
  const protocolsParam = protocols.length > 0 ? `&protocols=${protocols.join(`&protocols=`)}` : ''

  return useQuery<TraderInsights>({
    queryKey: queryKeys.traderInsights(protocols, tier, filters),
    queryFn: async () => {
      const url = new URL(`${apiBaseUrl}/traders/insights`)

      url.searchParams.append('tier', tier)
      url.searchParams.append('open_trades_limit', '10')
      url.searchParams.append('activity_feed_limit', '10')

      const res = await fetch(`${url.toString()}${protocolsParam}`, {
        method: 'POST',
        headers: {
          accept: 'application/json',
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(filters),
      })

      return handleApiResponse(res)
    },
  })
}

export default useTraderInsightsQuery
