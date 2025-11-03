import { Bar, IChartingLibraryWidget } from "public/static/charting_library/charting_library"

import { solanaApiBaseUrl } from "~/constants"
import { Candle } from "../CandleBuilder"
import { Event } from "../WebsocketClient"

type ChartData = {
  candles: Candle[]
  events: Event[]
}

export const fetchChartData = async (params: {
  address: string
  interval: string
  time_from: string
  time_to: string
  count_back: string
}) => {
  const url = new URL(`${solanaApiBaseUrl}/tokens/${params.address}/chart`)

  url.searchParams.set("interval", params.interval)
  url.searchParams.set("time_to", params.time_to)
  url.searchParams.set("time_from", params.time_from)
  url.searchParams.set("count_back", params.count_back)

  const data = (await fetch(url).then((res) => res.json())) as ChartData

  return {
    candles: data.candles,
    events: data.events,
    noData: data.candles.length === 0 /*  || data.candles.length < Number(params.count_back) */,
  }
}

export const transformBars = (bars: Bar[], supply?: number, toMcap?: boolean) =>
  toMcap && supply
    ? bars.map((b) => ({
        ...b,
        open: b.open * supply,
        high: b.high * supply,
        low: b.low * supply,
        close: b.close * supply,
      }))
    : bars

export function isValidTradingViewWidget(
  widget: IChartingLibraryWidget | null
): widget is IChartingLibraryWidget {
  if (!widget) return false

  try {
    widget.chart()
    return true
  } catch {
    return false
  }
}

export const generateIdFromEvent = (entry: Event): string | number => {
  return `${entry.time}-${entry.kind}-${entry.price}-${entry.volume}`
}

export const lastCandleNeedsCorrection = (lastCandle: Bar | undefined, newCandle: Bar): boolean => {
  if (!lastCandle) return false
  if (newCandle.time === lastCandle.time) return false
  if (lastCandle.close === newCandle.open) return false

  return true
}
