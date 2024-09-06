import { useQuery } from '@tanstack/react-query'

import handleApiResponse from '../../../utils/api'
import { AggregationType } from '../../../types'
import { queryKeys } from '../../overview/queryKeys'
import { ProtocolKeys } from '../../../constants/markets'
import { apiBaseUrl } from '../../../hooks/useCurrenciesApi'

type OIByTokensAndProtocolsBase = {
  aggregate_by: AggregationType
  long_volume: number
  long_orders: number
  short_volume: number
  short_orders: number
}

type Pair = {
  id: string
  name: string
  denom: string
  image: string
}

type OIByTokens = {
  aggregate_by: 'TOKEN'
  protocol: ProtocolKeys
} & OIByTokensAndProtocolsBase

type OIByProtocols = {
  aggregate_by: 'PROTOCOL'
  token: Pair
} & OIByTokensAndProtocolsBase

export type OIByTokensAndProtocols = OIByTokens | OIByProtocols

export type OIByTokensAndProtocolsArgs = {
  tokens: string[]
  protocols: ProtocolKeys[]
  aggregateBy: AggregationType
}

const useOpenInterestByTokensAndProtocols = (args: OIByTokensAndProtocolsArgs) => {
  return useQuery<OIByTokensAndProtocols[]>({
    queryKey: queryKeys.oiByTokensAndProtocols(args),
    queryFn: async () => {
      const url = new URL(`${apiBaseUrl}/open-interest/by-tokens-and-protocols`)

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

export default useOpenInterestByTokensAndProtocols
