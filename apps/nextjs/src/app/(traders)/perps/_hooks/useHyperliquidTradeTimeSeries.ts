import { getTradeFills, useHyperliquidQuery } from "@shotgun/hooks/perps/hyperliquid"

import { Trade, TradeAction } from "@shotgun/types"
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

  const fills = getTradeFills(
    trade,
    hyperliquidData?.trades ?? {},
    hyperliquidData?.remainingFills ?? {}
  )

  const timeseries: Record<string, { pnl: number; roi: number }> = {}

  if (!fills.length) {
    return { data: { timeseries, events: {} }, isLoading }
  }

  const buckets: Record<number, TradeAction[]> = {}

  fills.forEach((fill) => {
    const timestamp = fill.block_time

    if (!buckets[timestamp]) {
      buckets[timestamp] = []
    }

    buckets[timestamp].push(fill)
  })

  let size = 0
  let tokenAmount = 0
  let fees = 0
  let initialPositionValue = 0

  for (const timestamp of Object.keys(buckets)) {
    const bucket = buckets[Number(timestamp)]

    if (!bucket) continue

    const isFirstBucket = timestamp === Object.keys(buckets)[0]

    let bucketPrice = 0

    for (const action of bucket) {
      bucketPrice = action.price

      fees += action.fee
      size += action.size_delta
      tokenAmount += action.size_delta / bucketPrice

      if (isFirstBucket) {
        initialPositionValue = Math.abs(size * bucketPrice)
      }
    }

    if (isFirstBucket) {
      timeseries[timestamp] = { pnl: 0, roi: 0 }
      continue
    }

    const pnl = (tokenAmount * bucketPrice - size) * (trade.is_long ? 1 : -1) - fees
    const roi = (pnl / initialPositionValue) * 100

    timeseries[timestamp] = { pnl, roi }
  }

  return { data: { timeseries, events: {} }, isLoading }
}

export default useHyperliquidTradeTimeSeries
