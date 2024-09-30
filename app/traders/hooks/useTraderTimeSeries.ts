import { useQuery } from '@tanstack/react-query'

import { Tier } from '../../../types'
import { ProtocolKeys } from '../../../constants/protocols'
import { queryKeys } from '../../../constants/queryKeys'
import { apiBaseUrl } from '../../../hooks/useCurrenciesApi'
import { TimeSeriesEvents, TimeSeriesResponse } from '../../../types/timeSeries'

const useTraderTimeSeries = (
  traderAddress: string,
  protocol: ProtocolKeys | null,
  tier: Tier,
  max_datapoints: number
) =>
  useQuery<{ timeseries: TimeSeriesResponse; events: TimeSeriesEvents }>({
    queryKey: queryKeys.traderTimeSeries(traderAddress, protocol, tier, max_datapoints),

    queryFn: async () => {
      const url = new URL(`${apiBaseUrl}/traders/${traderAddress}/timeseries`)

      if (protocol) {
        url.searchParams.append('protocol', protocol)
      }
      if (max_datapoints) {
        url.searchParams.append('max_datapoints', max_datapoints.toString())
      }

      url.searchParams.append('tier', tier)

      const res = await fetch(url.toString())

      if (!res.ok) {
        return null
      }

      return res.json()
    },
  })

export default useTraderTimeSeries
