import { useQuery } from '@tanstack/react-query'

import handleApiResponse from '../../utils/api'
import { MarketKeys } from '../../constants/markets'
import { apiBaseUrl } from '../../hooks/useCurrenciesApi'

export type OpenInterest = {
  protocol: MarketKeys
  key: string
  timestamp: number
  long: number
  short: number
}

const useOpenInterestQuery = () => {
  return useQuery<OpenInterest[]>({
    queryKey: ['open-interest'],
    queryFn: async () => {
      const url = new URL(`${apiBaseUrl}/open-interest`)

      const res = await fetch(url.toString())

      return handleApiResponse(res)
    },
  })
}

export default useOpenInterestQuery
