import { useQuery } from '@tanstack/react-query'

import { MarketToken } from '../types'
import { queryKeys } from '../constants/queryKeys'
import { perpetualsApiBaseUrl } from './useCurrenciesApi'

const useMarketTokens = () => {
  return useQuery<{ [key in string]: MarketToken }>({
    queryKey: queryKeys.marketTokens,
    queryFn: async () =>
      await fetch(`${perpetualsApiBaseUrl}/v1/markets/tokens`).then((res) => {
        if (!res.ok) {
          throw new Error('Network response was not ok')
        }

        return res.json()
      }),
    staleTime: Infinity,
  })
}

export default useMarketTokens
