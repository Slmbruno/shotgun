import { useQuery } from '@tanstack/react-query'

import handleApiResponse from '../../../utils/api'
import { queryKeys } from '../../overview/queryKeys'
import { ProtocolKeys } from '../../../constants/markets'
import { apiBaseUrl } from '../../../hooks/useCurrenciesApi'
import { ExchangeType } from '../../../types'

export type FRRankingArgs = {
  denom: string | null
  limit: number
  ranking: 'HIGHEST' | 'LOWEST'
  exchange: ExchangeType
  protocols: ProtocolKeys[]
}

export type FRRanking = {
  [key in ProtocolKeys]: number | null
}

const useFRRankingQuery = (args: FRRankingArgs) => {
  return useQuery<FRRanking>({
    queryKey: queryKeys.fundingRateRanking(args),
    queryFn: async () => {
      const url = new URL(`${apiBaseUrl}/funding-rate/ranking`)

      url.searchParams.append('token', args.denom || '')
      url.searchParams.append('limit', args.limit.toString())
      url.searchParams.append('ranking', args.ranking)
      url.searchParams.append('exchange', args.exchange)

      const res = await fetch(url.toString(), {
        method: 'POST',
        headers: {
          accept: 'application/json',
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ protocols: args.protocols }),
      })

      return handleApiResponse(res)
    },
    enabled: Boolean(args.denom),
  })
}

export default useFRRankingQuery
