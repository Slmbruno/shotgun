import { useQuery } from "@tanstack/react-query"

import { Tier } from "@shotgun/types"
import { PerpsProtocolKeys } from "@shotgun/types/protocols"
import { EventsTimeSeries } from "@shotgun/types/timeSeries"
import handleApiResponse from "@shotgun/utils/api"

type ApiResponse = EventsTimeSeries

export type TokenPriceTimeSeriesArgs = {
  token: string
  tier: Tier
}

const useTokenPriceTimeSeriesQuery = (baseUrl: string, args: TokenPriceTimeSeriesArgs) => {
  return useQuery<ApiResponse>({
    queryKey: ["tokenPriceTimeSeries", args],
    queryFn: async () => {
      const url = new URL(`${baseUrl}/tokens/price-timeseries`)

      url.searchParams.append("token", args.token)
      url.searchParams.append("tier", args.tier.toString())
      url.searchParams.append("protocol", PerpsProtocolKeys.GMX_V2)

      const res = await fetch(url.toString())

      return handleApiResponse(res)
    },
  })
}

export default useTokenPriceTimeSeriesQuery
