import { useQuery } from '@tanstack/react-query'

import { TraderGeneralStats } from '../../../types'
import { queryKeys } from '../../../constants/queryKeys'
import { apiBaseUrl } from '../../../hooks/useCurrenciesApi'

const useGeneralStatsQuery = (traderAddress: string) =>
  useQuery<TraderGeneralStats>({
    queryKey: queryKeys.traderGeneralStats(traderAddress),
    queryFn: async () => {
      const res = await fetch(`${apiBaseUrl}/v1/traders/${traderAddress}/stats`).then((res) => {
        if (!res.ok) {
          throw new Error()
        }

        return res.json()
      })

      return res
    },
    enabled: Boolean(traderAddress),
  })

export default useGeneralStatsQuery
