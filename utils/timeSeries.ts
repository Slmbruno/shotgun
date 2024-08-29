import { TimeSeriesEntry } from '../types/timeSeries'

export type TimeSeriesPoint = {
  x: number
  y: number | null
  value?: number | null
}

export type TimeSeriesMap = { data: TimeSeriesPoint[] }[]

export const mapTimeSeriesData = (data: TimeSeriesEntry[]): TimeSeriesMap => {
  const timeSeriesData = data.map((entry) => ({
    x: new Date(Number(entry[0]) * 1000).getTime(),
    y: entry[1],
  }))

  return [{ data: timeSeriesData }]
}

export type SeriesMap = TimeSeriesPoint[]

export const mapSeriesData = (data: TimeSeriesEntry[]): SeriesMap => {
  const seriesData = data.map((entry) => ({
    x: new Date(Number(entry[0]) * 1000).getTime(),
    y: entry[1],
  }))

  return seriesData
}
