import { useQuery } from '@tanstack/react-query'

import handleApiResponse from '../../utils/api'
import { queryKeys } from '../overview/queryKeys'
import { MarketKeys } from '../../constants/markets'
import { apiBaseUrl } from '../../hooks/useCurrenciesApi'

export type FRRankingArgs = {
  denom: string | null
  ranking: 'HIGHEST' | 'LOWEST'
  side: 'SHORT' | 'LONG' | 'BOTH'
}

export type FRRanking = {
  [key in MarketKeys]: {
    value: number
    change_24h: number | null
  }
}

const useFRRankingQuery = (args: FRRankingArgs) => {
  return useQuery<FRRanking>({
    queryKey: queryKeys.fundingRateRanking(args),
    queryFn: async () => {
      const url = new URL(`${apiBaseUrl}/funding-rate/ranking`)

      url.searchParams.append('token', args.denom?.toString() || '')
      url.searchParams.append('ranking', args.ranking.toString())
      url.searchParams.append('side', args.side)

      const res = await fetch(url.toString())

      return handleApiResponse(res)
    },
    enabled: Boolean(args.denom),
  })
}

export default useFRRankingQuery
