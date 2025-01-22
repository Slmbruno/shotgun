import { TimeSeriesEntry, TimeSeriesResponse } from "@shotgun/types/timeSeries"

export type TimeSeriesPoint = {
  x: number
  y: number | null
  value?: number | null
  color?: string
}

export type TimeSeriesMap = {
  data: TimeSeriesPoint[]
  color?: string
  identifier?: string
}[]

export const mapTimeSeriesData = (data: TimeSeriesEntry[]): TimeSeriesMap => {
  const timeSeriesData = data.map((entry) => ({
    x: new Date(Number(entry[0]) * 1000).getTime(),
    y: entry[1],
  }))

  return [{ data: timeSeriesData }]
}

export type SeriesMap = TimeSeriesPoint[]

export const mapSeriesData = (data: TimeSeriesResponse): SeriesMap => {
  const seriesData = Object.entries(data).map(([timestamp, value]) => ({
    x: new Date(Number(timestamp) * 1000).getTime(),
    y: value,
  }))

  return seriesData
}
