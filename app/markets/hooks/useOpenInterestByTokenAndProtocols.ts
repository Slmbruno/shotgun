import { useQuery } from '@tanstack/react-query'

import handleApiResponse from '../../../utils/api'
import { queryKeys } from '../../overview/queryKeys'
import { ProtocolKeys } from '../../../constants/markets'
import { apiBaseUrl } from '../../../hooks/useCurrenciesApi'

export type OIByTokenAndProtocolsArgs = {
  token: string | null
  protocols: ProtocolKeys[] | null
}

export type OIByTokenAndProtocols = {
  protocol: ProtocolKeys
  long_volume: number
  long_orders: number
  short_volume: number
  short_orders: number
}

const useOpenInterestByTokenAndProtocols = (args: OIByTokenAndProtocolsArgs) => {
  return useQuery<OIByTokenAndProtocols[]>({
    queryKey: queryKeys.oiByTokenAndProtocols(args),
    queryFn: async () => {
      const url = new URL(`${apiBaseUrl}/open-interest/by-token-and-protocols`)

      url.searchParams.append('token', args.token?.toString() || '')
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
    enabled: args.token !== null && args.protocols !== null,
  })
}

export default useOpenInterestByTokenAndProtocols
