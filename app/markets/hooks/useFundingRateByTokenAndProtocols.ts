import { useQuery } from '@tanstack/react-query'

import handleApiResponse from '../../../utils/api'
import { queryKeys } from '../../overview/queryKeys'
import { ProtocolKeys } from '../../../constants/markets'
import { apiBaseUrl } from '../../../hooks/useCurrenciesApi'

export type FRByTokenAndProtocolsArgs = {
  token: string
  protocols: ProtocolKeys[]
}

export type FRByTokenAndProtocols = {
  protocol: ProtocolKeys
  value: number
}

const useFundingRateByTokenAndProtocols = (args: FRByTokenAndProtocolsArgs) => {
  return useQuery<FRByTokenAndProtocols[]>({
    queryKey: queryKeys.frByTokenAndProtocols(args),
    queryFn: async () => {
      const url = new URL(`${apiBaseUrl}/funding-rate/by-token-and-protocols`)

      url.searchParams.append('token', args.token?.toString() || '')
      args.protocols.forEach((protocol) => url.searchParams.append('protocols', protocol))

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

export default useFundingRateByTokenAndProtocols
