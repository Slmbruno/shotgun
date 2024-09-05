import { useQuery } from '@tanstack/react-query'

import handleApiResponse from '../../../utils/api'
import { queryKeys } from '../../overview/queryKeys'
import { ProtocolKeys } from '../../../constants/markets'
import { apiBaseUrl } from '../../../hooks/useCurrenciesApi'

export type OIByProtocolAndTokensArgs = {
  tokens: string[] | null
  protocol: ProtocolKeys | null
}

export type OIByProtocolAndTokens = {
  token: {
    name: string
    denom: string
    image: string
  }
  long_volume: number
  long_orders: number
  short_volume: number
  short_orders: number
}

const useOpenInterestByProtocolsAndTokens = (args: OIByProtocolAndTokensArgs) => {
  return useQuery<OIByProtocolAndTokens[]>({
    queryKey: queryKeys.oiByProtocolAndTokens(args),
    queryFn: async () => {
      const url = new URL(`${apiBaseUrl}/open-interest/by-protocol-and-tokens`)

      url.searchParams.append('protocol', args.protocol?.toString() || '')
      args.tokens?.forEach((token) => url.searchParams.append('tokens', token))

      const res = await fetch(url.toString(), {
        method: 'POST',
        headers: {
          accept: 'application/json',
          'Content-Type': 'application/json',
        },
      })

      return handleApiResponse(res)
    },
    enabled: args.protocol !== null && args.tokens !== null,
  })
}

export default useOpenInterestByProtocolsAndTokens
