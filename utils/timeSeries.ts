import { TimeSeries, TimeSeriesEntry } from '../types/timeSeries'

export type TimeSeriesPoint = {
  x: number
  y: number | null
  value?: number | null
}

export type TimeSeriesMap = { data: TimeSeriesPoint[] }[]

export const mergeTimeSeries = (data: TimeSeries[]) => {
  return data.reduce((acc, timeseries) => {
    timeseries.forEach((entry, index) => {
      const existingEntry = acc[index]

      if (existingEntry) {
        if (existingEntry[1] && entry[1]) {
          acc[index] = [acc[index][0], existingEntry[1] + entry[1]]
        }
      } else {
        acc.push(entry)
      }
    })

    return acc
  }, [])
}

export const mapTimeSeriesData = (data: TimeSeriesEntry[]): TimeSeriesMap => {
  const timeSeriesData = data.map((entry) => ({
    x: new Date(Number(entry[0]) * 1000).getTime(),
    y: entry[1],
  }))

  return [{ data: timeSeriesData }]
}

const convertTimeSeriesData = (series: TimeSeriesPoint[], startingPoint: number) => {
  let ratio = -1

  series.forEach((point) => {
    if (point.y && startingPoint && ratio === -1) {
      ratio = startingPoint / Number(point.y)
    }
  })

  const mappedData = series.map((point) => {
    let percentage = null

    if (point.y) {
      percentage = ((point.y * ratio - startingPoint) / startingPoint) * 100
    }

    return {
      x: point.x,
      y: percentage,
      value: point.y,
    }
  })

  return mappedData
}

export const timeSeriesDataTransformer = (data: { name: string; data: TimeSeriesPoint[] }[]) => {
  const walletSeriesPoints = [...data[0].data]
  const comparisonSeriesPoints = [...data[1].data]

  let startingPoint = null

  for (const point of walletSeriesPoints) {
    if (!startingPoint && point.y) {
      startingPoint = point.y
    }
  }

  if (startingPoint === null) {
    return [...data]
  }

  return [
    { ...data[0], data: convertTimeSeriesData(walletSeriesPoints, startingPoint) },
    { ...data[1], data: convertTimeSeriesData(comparisonSeriesPoints, startingPoint) },
  ]
}
