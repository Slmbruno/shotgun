import * as hl from "@nktkas/hyperliquid"

import { useHyperliquidQuery } from "@shotgun/hooks/perps/hyperliquid"

import { Trade, TradeStatus } from "@shotgun/types"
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

  const isOpenTrade = trade.status === TradeStatus.OPEN
  const isLong = trade.is_long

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
  let totalValue = 0
  let totalSize = 0
  let totalCost = 0

  const timeseries: Record<string, { pnl: number; roi: number }> = {}

  for (const timestamp of Object.keys(buckets)) {
    const bucket = buckets[Number(timestamp)]

    if (!bucket) continue

    const isFirstBucket = timestamp === Object.keys(buckets)[0]

    for (const fill of bucket) {
      const side = fill.side
      const size = Number(fill.sz)
      const value = size * Number(fill.px)

      pnl += Number(fill.closedPnl) - Number(fill.fee)

      if ((isLong && side === "B") || (!isLong && side === "A")) {
        totalValue += value

        if (isOpenTrade) {
          totalCost += value
          totalSize += size
        }
      } else if (isOpenTrade) {
        if (totalSize > 0) {
          const proportion = size / totalSize

          totalCost -= totalCost * proportion
          totalSize -= size
        }
      }
    }

    if (isFirstBucket) {
      timeseries[timestamp] = { pnl: 0, roi: 0 }
      continue
    }

    if (!isOpenTrade) {
      timeseries[timestamp] = { pnl, roi: (pnl / totalValue) * 100 }
      continue
    }

    let finalPnl = pnl
    let roiBase = totalValue || 1

    if (totalSize > 0 && trade.index_token.price) {
      const currentValue = totalSize * trade.index_token.price

      if (isLong) {
        finalPnl += currentValue - totalCost
      } else {
        finalPnl += totalCost - currentValue
      }
    }

    if (trade.hyperliquid_info?.position?.marginUsed) {
      roiBase = Number(trade.hyperliquid_info.position.marginUsed)
    }

    timeseries[timestamp] = { pnl: finalPnl, roi: (finalPnl / roiBase) * 100 }
  }

  return { data: { timeseries, events: {} }, isLoading }
}

export default useHyperliquidTradeTimeSeries
