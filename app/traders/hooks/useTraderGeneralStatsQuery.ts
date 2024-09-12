import { useQuery } from '@tanstack/react-query'

import { TraderGeneralStats } from '../../../types'
import { ProtocolKeys } from '../../../constants/protocols'
import { queryKeys } from '../../../constants/queryKeys'
import { apiBaseUrl } from '../../../hooks/useCurrenciesApi'

const useTraderGeneralStatsQuery = (traderAddress: string, protocol: ProtocolKeys | null) =>
  useQuery<TraderGeneralStats>({
    queryKey: queryKeys.traderGeneralStats(traderAddress, protocol),
    queryFn: async () => {
      const url = new URL(`${apiBaseUrl}/traders/${traderAddress}/stats`)

      if (protocol) {
        url.searchParams.append('protocol', protocol)
      }

      return await fetch(url.toString()).then((res) => {
        if (!res.ok) {
          throw new Error()
        }

        return res.json()
      })
    },
  })

export default useTraderGeneralStatsQuery
