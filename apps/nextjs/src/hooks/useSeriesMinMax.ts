import { useMemo } from "react"

import { TimeSeriesMap, TimeSeriesPoint } from "@shotgun/utils/timeSeries"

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

    // eslint-disable-next-line @typescript-eslint/no-unnecessary-condition
    const defaultColor = isNegative ? "#E9595C" : "#60CA8B"

    return { maxValue, minValue, defaultColor }
  }, [data])
}

export default useSeriesMinMax

// const useSeriesMinMax = (data: TimeSeriesMap) => {
//   return useMemo(() => {
//     let isNegative = false
//     let maxValue = 0
//     let minValue = Number.MAX_VALUE

//     const seriesArray = Array.isArray(data) ? data : [data]

//     seriesArray.forEach((timeseries, index) => {
//       const datapoints = Array.isArray(timeseries) ? timeseries : timeseries.data

//       if (datapoints.length === 0) return

//       let initialValue = datapoints[0].y
//       const latestValue = datapoints[datapoints.length - 1].y

//       datapoints.forEach((entry) => {
//         if (entry && entry.y !== null && entry.y !== undefined) {
//           const yValue = Number(entry.y)

//           if (yValue < minValue) minValue = yValue
//           if (yValue > maxValue) maxValue = yValue
//           if (initialValue === null) initialValue = yValue
//         }
//       })

//       if (index === 0) {
//         isNegative = Number(latestValue) < Number(initialValue)
//       }
//     })

//     const defaultColor = isNegative ? "#E9595C" : "#60CA8B"

//     return { maxValue, minValue, defaultColor }
//   }, [data])
// }

// export default useSeriesMinMax
