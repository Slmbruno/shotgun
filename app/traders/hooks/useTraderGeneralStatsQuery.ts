import { useQuery } from '@tanstack/react-query'

import { TraderGeneralStats } from '../../../types'
import { MarketKeys } from '../../../constants/markets'
import { queryKeys } from '../../../constants/queryKeys'
import { apiBaseUrl } from '../../../hooks/useCurrenciesApi'

const useTraderGeneralStatsQuery = (traderAddress: string, protocol: MarketKeys | null) =>
  useQuery<TraderGeneralStats>({
    queryKey: queryKeys.traderGeneralStats(traderAddress, protocol),
    queryFn: async () => {
      const res = await fetch(
        `${apiBaseUrl}/v1/traders/${traderAddress}/stats?protocol=${protocol}`
      ).then((res) => {
        if (!res.ok) {
          throw new Error()
        }

        return res.json()
      })

      return res
    },
    enabled: Boolean(traderAddress) && Boolean(protocol),
  })

export default useTraderGeneralStatsQuery
