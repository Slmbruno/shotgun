import { useQuery } from "@tanstack/react-query"

import handleApiResponse from "@shotgun/utils/api"

import { solanaApiBaseUrl } from "~/constants"

const useSpotPortfolioTimeseriesQuery = (
  selectedWallet: string,
  skipCache: boolean,
  enabled: boolean
) => {
  return useQuery({
    queryKey: ["spot-portfolio-timeseries", selectedWallet],
    queryFn: async () => {
      const url = new URL(`${solanaApiBaseUrl}/wallet/${selectedWallet}/pnl_timeseries`)

      url.searchParams.append("skip_cache", skipCache ? "true" : "false")

      const res = await fetch(url.toString())

      return handleApiResponse<{
        timeseries: Record<string, number | null>
      }>(res)
    },
    enabled,
  })
}

export default useSpotPortfolioTimeseriesQuery
