import { useQuery } from '@tanstack/react-query'

import { apiBaseUrl } from '../useCurrenciesApi'
import { queryKeys } from '../../constants/queryKeys'
import { MarketKeys } from '../../constants/markets'
import { Filter, Tier, TraderInsights } from '../../types'

const useTraderInsightsQuery = (
  tier: Tier,
  protocols: MarketKeys[],
  traderAddresses: string[] | null,
  filters: Filter[]
) => {
  const protocolsParam = protocols.length > 0 ? `&protocols=${protocols.join(`&protocols=`)}` : ''
  const traderAddressesParam =
    traderAddresses && traderAddresses?.length > 0
      ? `&traders_address_list=${traderAddresses.join(`&traders_address_list=`)}`
      : ''

  return useQuery<TraderInsights>({
    queryKey: queryKeys.traderInsights(protocols, tier, traderAddresses, filters),
    queryFn: async () => {
      const res = await fetch(
        `${apiBaseUrl}/traders/insights?tier=${tier}&open_trades_limit=${10}&activity_feed_limit=${10}${traderAddressesParam}${protocolsParam}`,
        {
          method: 'POST',
          headers: {
            accept: 'application/json',
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(filters),
        }
      ).then((res) => {
        if (!res.ok) {
          return null
        }

        return res.json()
      })

      return res
    },
  })
}

export default useTraderInsightsQuery
