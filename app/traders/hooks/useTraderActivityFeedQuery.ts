import { useQuery } from '@tanstack/react-query'

import handleApiResponse from '../../../utils/api'
import { queryKeys } from '../../overview/queryKeys'
import { ProtocolKeys } from '../../../constants/protocols'
import { apiBaseUrl } from '../../../hooks/useCurrenciesApi'
import { ActivityFeed } from '../../overview/hooks/useGlobalActivityFeedQuery'

const useTraderActivityFeedQuery = (
  walletAddress: string,
  limit: number,
  protocol: ProtocolKeys | null,
  isOpen?: boolean
) => {
  return useQuery<ActivityFeed[]>({
    queryKey: queryKeys.traderActivityFeed(limit, protocol),
    queryFn: async () => {
      const url = new URL(`${apiBaseUrl}/traders/${walletAddress}/activity-feed`)

      url.searchParams.append('limit', limit.toString())
      protocol && url.searchParams.append('protocol', protocol)

      const res = await fetch(url.toString())

      return handleApiResponse(res)
    },
    enabled: isOpen,
  })
}

export default useTraderActivityFeedQuery
