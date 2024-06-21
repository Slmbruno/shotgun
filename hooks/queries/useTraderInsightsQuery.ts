import { useQuery } from '@tanstack/react-query'

import { apiBaseUrl } from '../useCurrenciesApi'
import { queryKeys } from '../../constants/queryKeys'
import { MARKETS, MarketKeys } from '../../constants/markets'
import { Filter, Tier, TraderInsights } from '../../types'

const useTraderInsightsQuery = (
  tier: Tier,
  selectedProtocols: MarketKeys[],
  traderAddresses: string[] | null,
  filters: Filter[]
) => {
  const protocols =
    selectedProtocols.length === 0 ? (Object.keys(MARKETS) as MarketKeys[]) : selectedProtocols
  const protocolsParam = `${protocols.join(`&protocols=`)}`

  const traderAddressesParam =
    traderAddresses && traderAddresses.length > 0
      ? `&traders_address_list=${traderAddresses.join(`&traders_address_list=`)}`
      : ''

  return useQuery<TraderInsights>({
    queryKey: queryKeys.traderInsights(selectedProtocols, tier, traderAddresses, filters),
    queryFn: async () => {
      const res = await fetch(
        `${apiBaseUrl}/v1/traders/insights?protocols=${protocolsParam}&tier=${tier}${traderAddressesParam}&open_trades_limit=${10}`,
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
