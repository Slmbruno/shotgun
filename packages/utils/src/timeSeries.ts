import {
  SeriesMap,
  TimeSeriesEntry,
  TimeSeriesMap,
  TimeSeriesResponse,
} from "@shotgun/types/timeSeries"

export const mapTimeSeriesData = (data: TimeSeriesEntry[]): TimeSeriesMap => {
  const timeSeriesData = data.map((entry) => ({
    x: new Date(Number(entry[0]) * 1000).getTime(),
    y: entry[1],
  }))

  return [{ data: timeSeriesData }]
}

export const mapSeriesData = (data: TimeSeriesResponse): SeriesMap => {
  const seriesData = Object.entries(data).map(([timestamp, value]) => ({
    x: new Date(Number(timestamp) * 1000).getTime(),
    y: value,
  }))

  return seriesData
}
