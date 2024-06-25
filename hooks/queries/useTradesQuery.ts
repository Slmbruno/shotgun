import { useQuery } from '@tanstack/react-query'

import { SortDir, Trade } from '../../types'
import { apiBaseUrl } from './../useCurrenciesApi'
import { queryKeys } from '../../constants/queryKeys'
import { MARKETS, MarketKeys } from '../../constants/markets'
import { TradesSortType } from '../../app/orders/OrdersTable'

interface ApiResponse {
  response: Trade[]
  total: number
}

const useTradesQuery = (
  selectedTokens: string[],
  selectedProtocols: MarketKeys[],
  isOpen: boolean,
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
    queryKey: queryKeys.trades(protocols, isOpen, sortBy, sortDir, limit, offset, pairs),
    queryFn: async () => {
      const res = await fetch(
        `${apiBaseUrl}/v1/trades?protocols=${protocolsParam}&is_open=${isOpen}${pairsParam}&offset=${offset}&limit=${limit}&sort_direction=${sortDir}`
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
