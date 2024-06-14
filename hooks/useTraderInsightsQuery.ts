import { useQuery } from '@tanstack/react-query'

import { queryKeys } from '../constants/queryKeys'
import { perpetualsApiBaseUrl } from './useCurrenciesApi'
import { MARKETS, MarketKeys } from '../constants/markets'
import { AvgTraderStats, Filter, MarketGlobalStats, Tier, Trade } from '../types'

export interface TraderInsights {
  open_trades: Trade[]
  global_stats: MarketGlobalStats[]
  avg_stats: AvgTraderStats[]
}

export type Pagination = {
  protocol: MarketKeys
  current_offset: number
  total_stats: number
}[]

const useTraderInsightsQuery = (
  tier: Tier,
  selectedProtocols: MarketKeys[],
  traderAddresses: string[] | null,
  filter?: Filter
) => {
  const protocols =
    selectedProtocols.length === 0 ? (Object.keys(MARKETS) as MarketKeys[]) : selectedProtocols
  const protocolsParam = `${protocols.join(`&protocols=`)}`

  const traderAddressesParam =
    traderAddresses && traderAddresses.length > 0
      ? `&traders_address_list=${traderAddresses.join(`&traders_address_list=`)}`
      : ''
  console.log(traderAddresses)
  return useQuery<TraderInsights>({
    queryKey: queryKeys.traderInsights(selectedProtocols, tier, traderAddresses),
    queryFn: async () => {
      const res = await fetch(
        `${perpetualsApiBaseUrl}/v1/traders/insights?protocols=${protocolsParam}&tier=${tier}${traderAddressesParam}&open_trades_limit=${10}`,
        {
          method: 'POST',
          headers: {
            accept: 'application/json',
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(filter ? [filter] : []),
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
