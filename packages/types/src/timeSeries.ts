export type TimeSeriesResponse = Record<number, number | null>

export type TimeSeriesEntry = [timestamp: string, value: number | null]

export type TimeSeries = TimeSeriesEntry[]

export type EventsTimeSeries = {
  timeseries: TimeSeriesResponse
  events: TimeSeriesEvent
}

export interface TieredTimeSeries {
  tier: TimeSeriesMode
  timeseries: TimeSeriesResponse
}

export enum TimeSeriesMode {
  DAY = "1d",
  WEEK = "7d",
  MONTH = "30d",
  YEAR = "365d",
}

export const timeseriesLabelMap = {
  [TimeSeriesMode.DAY]: "1D",
  [TimeSeriesMode.WEEK]: "1W",
  [TimeSeriesMode.MONTH]: "1M",
  [TimeSeriesMode.YEAR]: "1Y",
}

export type TimeSeriesEvent = {
  event_key: "INCREASE" | "DECREASE"
  event_data: {
    price: number
    size_delta: number
    collateral_delta: number
  }
}

export type TimeSeriesEvents = Record<string, TimeSeriesEvent>

export type TradeTimeseries = {
  timeseries: Record<string, { pnl: number; roi: number }>
  events: TimeSeriesEvents
}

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

export type SeriesMap = TimeSeriesPoint[]
