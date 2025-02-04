import { useQuery } from "@tanstack/react-query"

import { Tier } from "@shotgun/types"
import { EventsTimeSeries } from "@shotgun/types/timeSeries"
import handleApiResponse from "@shotgun/utils/api"

import { apiBaseUrl } from "./useCurrenciesApi"

type ApiResponse = EventsTimeSeries

export type TokenPriceTimeSeriesArgs = {
  token: string
  tier: Tier
}

const useTokenPriceTimeSeriesQuery = (args: TokenPriceTimeSeriesArgs) => {
  return useQuery<ApiResponse>({
    queryKey: [args, "tokenPriceTimeSeries"],
    queryFn: async () => {
      const url = new URL(`${apiBaseUrl}/tokens/price-timeseries`)

      url.searchParams.append("token", args.token)
      url.searchParams.append("tier", args.tier.toString())

      const res = await fetch(url.toString())

      return handleApiResponse(res)
    },
  })
}

export default useTokenPriceTimeSeriesQuery
