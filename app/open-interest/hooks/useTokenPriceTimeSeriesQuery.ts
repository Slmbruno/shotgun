import { useQuery } from "@tanstack/react-query"

import { EventsTimeSeries } from "~/types/timeSeries"
import { apiBaseUrl } from "../../../hooks/useCurrenciesApi"
import { Tier } from "../../../types"
import handleApiResponse from "../../../utils/api"
import { queryKeys } from "../../overview/queryKeys"

type ApiResponse = EventsTimeSeries

export type TokenPriceTimeSeriesArgs = {
  token: string
  tier: Tier
}

const useTokenPriceTimeSeriesQuery = (args: TokenPriceTimeSeriesArgs) => {
  return useQuery<ApiResponse>({
    queryKey: queryKeys.tokenPriceTimeSeries(args),
    queryFn: async () => {
      const url = new URL(`${apiBaseUrl}/token-prices/timeseries`)

      url.searchParams.append("token", args.token)
      url.searchParams.append("tier", args.tier.toString())

      const res = await fetch(url.toString())

      return handleApiResponse(res)
    },
  })
}

export default useTokenPriceTimeSeriesQuery
