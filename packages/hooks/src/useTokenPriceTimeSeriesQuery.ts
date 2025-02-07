import { useQuery } from "@tanstack/react-query"

import { Tier } from "@shotgun/types"
import { EventsTimeSeries } from "@shotgun/types/timeSeries"
import handleApiResponse from "@shotgun/utils/api"

type ApiResponse = EventsTimeSeries

export type TokenPriceTimeSeriesArgs = {
  token: string
  tier: Tier
}

const useTokenPriceTimeSeriesQuery = (baseUrl: string, args: TokenPriceTimeSeriesArgs) => {
  return useQuery<ApiResponse>({
    queryKey: [args, "tokenPriceTimeSeries"],
    queryFn: async () => {
      const url = new URL(`${baseUrl}/tokens/price-timeseries`)

      url.searchParams.append("token", args.token)
      url.searchParams.append("tier", args.tier.toString())

      const res = await fetch(url.toString())

      return handleApiResponse(res)
    },
  })
}

export default useTokenPriceTimeSeriesQuery
