import { useQuery } from '@tanstack/react-query'

import { queryKeys } from '../constants/queryKeys'
import { SortDir, Trade, TradeStatus } from '../types'
import { MARKETS, MarketKeys } from '../constants/markets'
import { TradesSortType } from '../app/orders/TradesTable'
import { perpetualsApiBaseUrl } from './useCurrenciesApi'

interface ApiResponse {
  response: Trade[]
  total: number
}

const useTradesQuery = (
  selectedTokens: string[],
  selectedProtocols: MarketKeys[],
  status: TradeStatus,
  sortBy: TradesSortType,
  sortDir: SortDir,
  limit: number,
  offset: number
) => {
  const pairs = selectedTokens.length === 0 ? [] : selectedTokens
  const protocols =
    selectedProtocols.length === 0 ? (Object.keys(MARKETS) as MarketKeys[]) : selectedProtocols

  const protocolsParam = `${protocols.join(`&protocols=`)}`
  const pairsParam = pairs.length > 0 ? `&pairs=${pairs.join(`&pairs=`)}` : ''

  return useQuery<ApiResponse>({
    queryKey: queryKeys.trades(protocols, status, sortBy, sortDir, limit, offset, pairs),
    queryFn: async () => {
      const res = await fetch(
        `${perpetualsApiBaseUrl}/v1/trades?protocols=${protocolsParam}&status=${status}${pairsParam}&offset=${offset}&limit=${limit}&sort_by=${sortBy}&sort_direction=${sortDir}`
      ).then((res) => {
        if (!res.ok) {
          return { response: [], total: 0 }
        }

        return res.json()
      })

      return res
    },
  })
}

export default useTradesQuery
