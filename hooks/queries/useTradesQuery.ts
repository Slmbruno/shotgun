import { useQuery } from '@tanstack/react-query'

import { SortDir, Trade } from '../../types'
import { apiBaseUrl } from './../useCurrenciesApi'
import { ProtocolKeys } from '../../constants/markets'
import { queryKeys } from '../../constants/queryKeys'
import { TradesSortType } from '../../app/orders/OrdersTable'

interface ApiResponse {
  response: Trade[]
  total: number
}

const useTradesQuery = (
  tokens: string[],
  protocols: ProtocolKeys[],
  isOpen: boolean,
  sortBy: TradesSortType,
  sortDir: SortDir,
  limit: number,
  offset: number
) => {
  const pairsParam = tokens.length > 0 ? `&pairs=${tokens.join(`&pairs=`)}` : ''
  const protocolsParam = protocols.length > 0 ? `&protocols=${protocols.join(`&protocols=`)}` : ''

  return useQuery<ApiResponse>({
    queryKey: queryKeys.trades(protocols, isOpen, sortBy, sortDir, limit, offset, tokens),
    queryFn: async () => {
      const res = await fetch(
        `${apiBaseUrl}/trades?is_open=${isOpen}&offset=${offset}&limit=${limit}&sort_by=${sortBy}&sort_direction=${sortDir}${protocolsParam}${pairsParam}`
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
