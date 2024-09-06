import { useQuery } from '@tanstack/react-query'

import { AggregationType } from '../../../types'
import handleApiResponse from '../../../utils/api'
import { queryKeys } from '../../overview/queryKeys'
import { ProtocolKeys } from '../../../constants/markets'
import { apiBaseUrl } from '../../../hooks/useCurrenciesApi'

type FRByTokensAndProtocolsBase = {
  aggregate_by: AggregationType
  value: number
}

type Pair = {
  id: string
  name: string
  denom: string
  image: string
}

type FRByTokens = {
  aggregate_by: 'TOKEN'
  protocol: ProtocolKeys
} & FRByTokensAndProtocolsBase

type FRByProtocols = {
  aggregate_by: 'PROTOCOL'
  token: Pair
} & FRByTokensAndProtocolsBase

export type FRByTokensAndProtocols = FRByTokens | FRByProtocols

export type FRByTokensAndProtocolsArgs = {
  tokens: string[]
  protocols: ProtocolKeys[]
  aggregateBy: AggregationType
}

const useFundingRateByTokensAndProtocols = (args: FRByTokensAndProtocolsArgs) => {
  return useQuery<FRByTokensAndProtocols[]>({
    queryKey: queryKeys.frByTokensAndProtocols(args),
    queryFn: async () => {
      const url = new URL(`${apiBaseUrl}/funding-rate/by-tokens-and-protocols`)

      url.searchParams.append('aggregate_by', args.aggregateBy.toString() || '')

      args.tokens?.forEach((token) => url.searchParams.append('tokens', token))
      args.protocols?.forEach((protocol) => url.searchParams.append('protocols', protocol))

      const res = await fetch(url.toString(), {
        method: 'POST',
        headers: {
          accept: 'application/json',
          'Content-Type': 'application/json',
        },
      })

      return handleApiResponse(res)
    },
  })
}

export default useFundingRateByTokensAndProtocols
