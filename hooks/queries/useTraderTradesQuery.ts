import { useQuery } from '@tanstack/react-query'

import { Trade } from '../../types'
import { queryKeys } from '../../constants/queryKeys'
import { MarketKeys } from '../../constants/markets'
import { apiBaseUrl } from './../useCurrenciesApi'

const useTraderTradesQuery = (traderAddress: string, protocol: MarketKeys) => {
  return useQuery<Trade[]>({
    queryKey: queryKeys.traderTrades(traderAddress, protocol),
    queryFn: async () =>
      await fetch(`${apiBaseUrl}/v1/traders/${traderAddress}/trades?protocol=${protocol}`).then(
        async (res) => {
          if (!res.ok) {
            const errorMsg = await res
              .json()
              .then((data: { error: string; error_type: string }) => data?.error ?? 'Server Error')

            throw new Error(errorMsg)
          }

          return res.json()
        }
      ),
    enabled: Boolean(traderAddress),
  })
}

export default useTraderTradesQuery
