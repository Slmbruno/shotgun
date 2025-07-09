import * as hl from "@nktkas/hyperliquid"

import { useHyperliquidQuery } from "@shotgun/hooks/perps/hyperliquid"

import { Trade } from "@shotgun/types"
import { TradeTimeseries } from "@shotgun/types/timeSeries"

import { perpsApiBaseUrl } from "~/constants"

const useHyperliquidTradeTimeSeries = (
  trade: Trade
): { data: TradeTimeseries; isLoading: boolean } => {
  const { data: hyperliquidData, isLoading } = useHyperliquidQuery(
    perpsApiBaseUrl,
    trade.wallet_address,
    trade.protocol
  )

  const fills = hyperliquidData?.fillsByTrade[trade.id] ?? []

  if (isLoading || !fills.length) {
    return { data: { timeseries: {}, events: {} }, isLoading }
  }

  const buckets: Record<number, hl.Fill[]> = {}

  fills.forEach((fill) => {
    const timestamp = Math.floor(fill.time / 1000)

    if (!buckets[timestamp]) {
      buckets[timestamp] = []
    }

    buckets[timestamp].push(fill)
  })

  let pnl = 0
  let size = 0

  const timeseries: Record<string, { pnl: number; roi: number }> = {}

  for (const timestamp of Object.keys(buckets)) {
    const bucket = buckets[Number(timestamp)]

    if (!bucket) continue

    const isFirstBucket = timestamp === Object.keys(buckets)[0]

    for (const fill of bucket) {
      pnl += Number(fill.closedPnl) - Number(fill.fee)

      if ((trade.is_long && fill.side === "B") || (!trade.is_long && fill.side === "A")) {
        size += Number(fill.sz) * Number(fill.px)
      }
    }

    if (isFirstBucket) {
      timeseries[timestamp] = { pnl: 0, roi: 0 }
      continue
    }

    timeseries[timestamp] = {
      pnl,
      roi: (pnl / size) * 100,
    }
  }

  return { data: { timeseries, events: {} }, isLoading }
}

export default useHyperliquidTradeTimeSeries
