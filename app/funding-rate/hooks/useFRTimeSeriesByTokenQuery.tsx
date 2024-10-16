import { useQueries } from "@tanstack/react-query"

import { ProtocolKeys } from "../../../constants/protocols"
import { apiBaseUrl } from "../../../hooks/useCurrenciesApi"
import { Tier } from "../../../types"
import { EventsTimeSeries } from "../../../types/timeSeries"
import handleApiResponse from "../../../utils/api"
import { queryKeys } from "../../overview/queryKeys"

export type FRTimeSeriesByTokenArgs = {
  tier: Tier
  tokens: string[]
  protocol: ProtocolKeys
}

const useFRTimeSeriesByTokenQuery = (args: FRTimeSeriesByTokenArgs) => {
  return useQueries({
    queries: args.tokens.slice(0, 10).map((token) => ({
      queryKey: queryKeys.fundingRateTimeSeriesByToken({ ...args, tokens: [token] }),
      queryFn: async () => {
        const url = new URL(`${apiBaseUrl}/funding-rate/timeseries`)

        url.searchParams.append("token", token)
        url.searchParams.append("tier", args.tier)
        args.protocol && url.searchParams.append("protocol", args.protocol)

        const res = await fetch(url.toString())

        return {
          data: (await handleApiResponse(res)) as EventsTimeSeries | undefined,
          name: token,
        }
      },
      enabled: Boolean(args.protocol),
    })),
    combine: (res) => ({
      isLoading: res.some((query) => query.isLoading),
      data: res.map((query) => ({ ...query.data })),
    }),
  })
}
export default useFRTimeSeriesByTokenQuery
