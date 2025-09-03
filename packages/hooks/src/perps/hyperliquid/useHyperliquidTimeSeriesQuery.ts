import { useQuery, UseQueryOptions } from "@tanstack/react-query"

import { HyperLiquidTier } from "@shotgun/types/hyperliquid"
import { TimeSeriesResponse } from "@shotgun/types/timeSeries"

type TierStats = {
  accountValueHistory: [string, string][]
  pnlHistory: [string, string][]
  vlm: string
}

type HyperLiquidTimeSeries = [HyperLiquidTier, TierStats][]

const useHyperliquidTimeSeriesQuery = (
  address: string,
  queryOptions?: Partial<UseQueryOptions<Record<HyperLiquidTier, TimeSeriesResponse>>>
) => {
  return useQuery({
    queryKey: ["time-series"],
    queryFn: async () => {
      const response = await fetch("https://api.hyperliquid.xyz/info", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          type: "portfolio",
          user: address,
        }),
      })

      const data = (await response.json()) as HyperLiquidTimeSeries

      const formattedData = data.reduce(
        (acc, [tier, history]) => {
          if (!isTierValid(tier)) {
            return acc
          }

          const mappedData = transformHistory(history.pnlHistory)

          if (isTierAvailable(mappedData)) {
            acc[tier] = mappedData
          }

          return acc
        },
        {} as Record<HyperLiquidTier, TimeSeriesResponse>
      )

      return formattedData
    },
    ...queryOptions,
  })
}

function isTierValid(tier: HyperLiquidTier): boolean {
  return Object.values(HyperLiquidTier).some((t) => t === tier)
}

function isTierAvailable(history: TimeSeriesResponse): boolean {
  return Object.values(history).some((value) => value !== 0)
}

function transformHistory(history: [string, string][]): TimeSeriesResponse {
  return Object.fromEntries(history.map(([timestamp, value]) => [Number(timestamp), Number(value)]))
}

export default useHyperliquidTimeSeriesQuery
