import { useMemo } from "react"

import useMultipleTimeseriesQueries from "./useMultipleTimeseriesQueries"

const useAggregatedTimeseries = (selectedWallets: string[]) => {
  const queries = useMultipleTimeseriesQueries(selectedWallets)

  const aggregatedTimeseries = useMemo(() => {
    const allData = queries.map((q) => q.data).filter(Boolean)

    if (allData.length === 0) return { timeseries: {} }

    const allTimestamps = new Set<string>()

    allData.forEach((data) => {
      Object.keys(data?.timeseries ?? {}).forEach((timestamp) => {
        allTimestamps.add(timestamp)
      })
    })

    const aggregatedTimeseries: Record<string, number | null> = {}
    const sortedTimestamps = Array.from(allTimestamps).sort()

    const lastKnownPnl: Record<string, number> = {}

    for (const timestamp of sortedTimestamps) {
      let totalPnl = 0
      let hasAnyData = false

      for (const walletData of allData) {
        if (!walletData) continue

        const currentPnl = walletData.timeseries[timestamp]

        if (currentPnl !== null && currentPnl !== undefined) {
          lastKnownPnl[walletData.wallet_address] = currentPnl
          totalPnl += currentPnl
          hasAnyData = true
        } else if (lastKnownPnl[walletData.wallet_address] !== undefined) {
          // Use last known value if current timestamp has no data
          totalPnl += lastKnownPnl[walletData.wallet_address]!
          hasAnyData = true
        }
      }

      aggregatedTimeseries[timestamp] = hasAnyData ? totalPnl : null
    }

    return { timeseries: aggregatedTimeseries }
  }, [queries])

  const isLoading = queries.some((q) => q.isLoading)
  const isError = queries.some((q) => q.isError)

  return {
    data: aggregatedTimeseries,
    isLoading,
    isError,
  }
}

export default useAggregatedTimeseries
