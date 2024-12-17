import { useMemo } from "react"

import { TimeSeriesMap } from "~/utils/timeSeries"

const useSeriesMinMax = (data: TimeSeriesMap) => {
  return useMemo(() => {
    let isNegative = false
    let maxValue = 0
    let minValue = Number.MAX_VALUE

    const seriesArray = Array.isArray(data) ? data : [data]

    seriesArray.forEach((timeseries, index) => {
      const datapoints = Array.isArray(timeseries) ? timeseries : timeseries.data

      if (datapoints.length === 0) return

      let initialValue = datapoints[0].y
      const latestValue = datapoints[datapoints.length - 1].y

      datapoints.forEach((entry) => {
        if (entry && entry.y !== null && entry.y !== undefined) {
          const yValue = Number(entry.y)

          if (yValue < minValue) minValue = yValue
          if (yValue > maxValue) maxValue = yValue
          if (initialValue === null) initialValue = yValue
        }
      })

      if (index === 0) {
        isNegative = Number(latestValue) < Number(initialValue)
      }
    })

    const defaultColor = isNegative ? "#E9595C" : "#60CA8B"

    return { maxValue, minValue, defaultColor }
  }, [data])
}

export default useSeriesMinMax
