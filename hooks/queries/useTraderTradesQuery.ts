import { useQuery } from '@tanstack/react-query'

import { Trade } from '../../types'
import { apiBaseUrl } from './../useCurrenciesApi'
import { MarketKeys } from '../../constants/markets'
import { queryKeys } from '../../constants/queryKeys'

const useTraderTradesQuery = (traderAddress: string, protocol: MarketKeys | null) => {
  return useQuery<Trade[]>({
    queryKey: queryKeys.traderTrades(traderAddress, protocol),
    queryFn: async () => {
      const url = new URL(`${apiBaseUrl}/traders/${traderAddress}/trades`)

      if (protocol) {
        url.searchParams.append('protocol', protocol)
      }

      const res = await fetch(url.toString())

      if (!res.ok) {
        const errorMsg = await res
          .json()
          .then((data: { error: string; error_type: string }) => data?.error ?? 'Server Error')

        throw new Error(errorMsg) //TODO
      }

      return res.json()
    },
  })
}

export default useTraderTradesQuery
