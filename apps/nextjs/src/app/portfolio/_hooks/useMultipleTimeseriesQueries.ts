import { useQueries } from "@tanstack/react-query"

import handleApiResponse from "@shotgun/utils/api"

import { solanaApiBaseUrl } from "~/constants"

type TimeseriesData = {
  timeseries: Record<string, number | null>
}

const useMultipleTimeseriesQueries = (selectedWallets: string[]) => {
  return useQueries({
    queries: selectedWallets.map((wallet) => ({
      queryKey: ["spot-portfolio-timeseries", wallet],
      queryFn: async () => {
        const url = new URL(`${solanaApiBaseUrl}/wallet/${wallet}/pnl_timeseries`)
        url.searchParams.append("skip_cache", "true")
        const res = await fetch(url.toString())
        const data = await handleApiResponse<TimeseriesData>(res)
        return { wallet_address: wallet, ...data }
      },
    })),
  })
}

export default useMultipleTimeseriesQueries
