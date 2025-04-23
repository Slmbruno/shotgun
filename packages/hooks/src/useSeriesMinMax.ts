import { useMemo } from "react"

import { TimeSeriesMap, TimeSeriesPoint } from "@shotgun/types/timeSeries"

const useSeriesMinMax = (data: TimeSeriesMap) => {
  return useMemo(() => {
    let isNegative = false
    let maxValue = 0
    let minValue = Number.MAX_VALUE

    const seriesArray: TimeSeriesMap = Array.isArray(data) ? data : [data]

    seriesArray.forEach((timeseries, index) => {
      const datapoints: TimeSeriesPoint[] = timeseries.data

      if (datapoints.length === 0) return

      let initialValue: number | null = datapoints[0]?.y != null ? Number(datapoints[0].y) : null
      const latestValue = Number(datapoints[datapoints.length - 1]?.y ?? 0)

      datapoints.forEach((entry) => {
        if (entry.y !== null) {
          const yValue = Number(entry.y)

          if (yValue < minValue) minValue = yValue
          if (yValue > maxValue) maxValue = yValue
          if (initialValue === null) initialValue = yValue
        }
      })

      if (index === 0 && initialValue !== null) {
        isNegative = latestValue < initialValue
      }
    })

    // If no valid values were found, set defaults
    if (minValue === Number.MAX_VALUE) minValue = 0

    // eslint-disable-next-line @typescript-eslint/no-unnecessary-condition
    const defaultColor = isNegative ? "var(--destructive)" : "var(--positive)"

    return { maxValue, minValue, defaultColor }
  }, [data])
}

export default useSeriesMinMax
