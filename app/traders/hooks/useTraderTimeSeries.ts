import { useQuery } from '@tanstack/react-query'

import { Tier } from '../../../types'
import { MarketKeys } from '../../../constants/markets'
import { queryKeys } from '../../../constants/queryKeys'
import { apiBaseUrl } from '../../../hooks/useCurrenciesApi'
import { TimeSeriesEvents, TimeSeriesResponse } from '../../../types/timeSeries'

const useTraderTimeSeries = (traderAddress: string, protocol: MarketKeys | null, tier: Tier) =>
  useQuery<{ timeseries: TimeSeriesResponse; events: TimeSeriesEvents }>({
    queryKey: queryKeys.traderTimeSeries(traderAddress, protocol, tier),
    queryFn: async () => {
      const res = await fetch(
        `${apiBaseUrl}/v1/traders/${traderAddress}/timeseries?protocol=${protocol}&tier=${tier}`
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

export default useTraderTimeSeries
