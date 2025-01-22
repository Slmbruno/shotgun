import { useQuery } from "@tanstack/react-query"

import { apiBaseUrl } from "../../../hooks/useCurrenciesApi"

import { Tier } from "@shotgun/types"
import { EventsTimeSeries } from "@shotgun/types/timeSeries"
import handleApiResponse from "@shotgun/utils/api"

import { queryKeys } from "../queryKeys"

type ApiResponse = EventsTimeSeries

export type TokenPriceTimeSeriesArgs = {
  token: string
  tier: Tier
}

const useTokenPriceTimeSeriesQuery = (args: TokenPriceTimeSeriesArgs) => {
  return useQuery<ApiResponse>({
    queryKey: queryKeys.tokenPriceTimeSeries(args),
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
