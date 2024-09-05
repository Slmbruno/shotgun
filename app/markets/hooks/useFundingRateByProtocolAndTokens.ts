import { useQuery } from '@tanstack/react-query'

import handleApiResponse from '../../../utils/api'
import { queryKeys } from '../../overview/queryKeys'
import { ProtocolKeys } from '../../../constants/markets'
import { apiBaseUrl } from '../../../hooks/useCurrenciesApi'

export type FRByProtocolAndTokensArgs = {
  tokens: string[] | null
  protocol: ProtocolKeys | null
}

export type FRByProtocolAndTokens = {
  token: {
    name: string
    denom: string
    image: string
  }
  value: number
}

const useFundingRateByProtocolAndTokens = (args: FRByProtocolAndTokensArgs) => {
  return useQuery<FRByProtocolAndTokens[]>({
    queryKey: queryKeys.frByProtocolAndTokens(args),
    queryFn: async () => {
      const url = new URL(`${apiBaseUrl}/funding-rate/by-protocol-and-tokens`)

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

export default useFundingRateByProtocolAndTokens
