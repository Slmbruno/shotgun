import { useQuery } from "@tanstack/react-query"

import { Tier, Trade, TradeAction, TraderStats, TradeStatus } from "@shotgun/types"
import {
  AssetPosition,
  HyperLiquidSide,
  HyperLiquidTrade,
  HyperStats,
  UserFill,
} from "@shotgun/types/hyperliquid"
import { PerpsProtocolKeys } from "@shotgun/types/protocols"

import { fetchClearingHouseState } from "./fetchClearingHouseState"
import { fetchHyperStats } from "./fetchHyperStats"
import { fetchTokensMetadata, TokenMetadata } from "./fetchTokensMetadata"
import { fetchUserFills } from "./fetchUserFills"

const useHyperliquidQuery = (apiBaseUrl: string, address: string, protocol: PerpsProtocolKeys) => {
  return useQuery({
    queryKey: ["hyperliquid", address],
    queryFn: async () => {
      const [fills, hyperStats, clearingHouseState] = await Promise.all([
        fetchUserFills(address),
        fetchHyperStats(address),
        fetchClearingHouseState(address),
      ])

      const remainingFills: Record<string, UserFill[]> = {}

      const trades: Record<string, [HyperLiquidTrade, UserFill[]]> = hyperStats.all_trades.reduce(
        (acc, trade) => {
          acc[getTradeId(trade)] = [trade, []]
          return acc
        },
        {} as Record<string, [HyperLiquidTrade, UserFill[]]>
      )

      for (const fill of fills) {
        let fillMatched = false

        const fillDir = fill.dir.toLowerCase()

        if (!fillDir.includes("long") && !fillDir.includes("short")) continue

        // we need to cut fills that happen before the oldest trade

        for (const trade of hyperStats.all_trades) {
          if (!fillMatchesTrade(fill, trade)) continue

          fillMatched = true

          const tradeId = getTradeId(trade)

          if (!trades[tradeId]) {
            trades[tradeId] = [trade, []]
          } else {
            trades[tradeId][1].push(fill)
          }
        }

        if (!fillMatched) {
          const currentFills = remainingFills[fill.coin]

          if (currentFills) {
            currentFills.push(fill)
          } else {
            remainingFills[fill.coin] = [fill]
          }
        }
      }

      const tokensMetadata = await fetchTokensMetadata(
        apiBaseUrl,
        getAllTokens(trades, clearingHouseState.assetPositions)
      )

      const closedOrders = Object.entries(trades)
        .map(([_, [trade, fills]]) =>
          convertHyperLiquidTrade(trade, fills, address, tokensMetadata)
        )
        .sort((a, b) => (b.close_block_time ?? 0) - (a.close_block_time ?? 0))

      const openOrders = clearingHouseState.assetPositions
        .map((assetPos) => {
          const fills = remainingFills[assetPos.position.coin]

          if (!fills) return null

          return convertHyperLiquidTrade(assetPos, fills, address, tokensMetadata)
        })
        .filter((trade) => trade !== null)

      let longs = 0
      let shorts = 0

      closedOrders.forEach((trade) => {
        if (trade.is_long) {
          longs += 1
        } else {
          shorts += 1
        }
      })

      const bias = {
        longPercentage: (longs / closedOrders.length) * 100,
        shortPercentage: (shorts / closedOrders.length) * 100,
      }

      return {
        trades,
        bias,
        topAssets: hyperStats.stats_per_asset,
        remainingFills,
        closedOrders,
        openOrders,
        stats: convertHyperStats(hyperStats, closedOrders, address),
      }
    },
    enabled: protocol === PerpsProtocolKeys.HYPERLIQUID,
    staleTime: 30000,
    // staleTime: 30000, // 30 seconds
    // gcTime: 5 * 60 * 1000, // 5 minutes
  })
}

export const getTradeFills = (
  trade: Trade,
  trades: Record<string, [HyperLiquidTrade, UserFill[]]>,
  remainingFills: Record<string, UserFill[]>
) => {
  let fills = []

  if (trade.status === TradeStatus.OPEN) {
    const openTrades = remainingFills[trade.index_token.name]
    fills = openTrades?.reverse() ?? []
  } else {
    fills =
      trades[`${trade.index_token.name}_${trade.open_block_time}_${trade.close_block_time}`]?.[1] ??
      []
  }

  return fills.map((fill, index) =>
    convertUserFill(fill, trade, index === fills.length - 1, index === 0)
  )
}

function getTradeId(trade: HyperLiquidTrade) {
  return `${trade.coin}_${toTimestamp(trade.start_time)}_${toTimestamp(trade.end_time)}`
}

function fillMatchesTrade(fill: UserFill, trade: HyperLiquidTrade) {
  const fillSide = fill.dir.toLowerCase().includes("long")
  const tradeSide = trade.direction.toLowerCase().includes("long")

  if (fillSide !== tradeSide) return false
  if (fill.coin !== trade.coin) return false
  if (!timestampWithinRange(fill, trade)) return false

  return true
}

function timestampWithinRange(fill: UserFill, trade: HyperLiquidTrade) {
  const fillTimestamp = Math.floor(fill.time / 1000)
  const startTimestamp = toTimestamp(trade.start_time)
  const endTimestamp = toTimestamp(trade.end_time)

  return fillTimestamp >= startTimestamp && fillTimestamp <= endTimestamp
}

function toTimestamp(dateStr: string): number {
  // Convert "YYYY-MM-DD HH:MM:SS" to ISO 8601 by replacing the space with "T"
  const isoString = dateStr.replace(" ", "T") + "Z" // Append "Z" to treat it as UTC

  return Math.floor(new Date(isoString).getTime() / 1000)
}

export function convertUserFill(data: UserFill, trade: Trade, isOpen: boolean, isClose: boolean) {
  let isIncrease = false

  if (trade.is_long) {
    isIncrease = data.side === HyperLiquidSide.LONG
  } else {
    isIncrease = data.side === HyperLiquidSide.SHORT
  }

  const tradeAction: TradeAction = {
    wallet_address: trade.wallet_address,
    block_time: Math.floor(data.time / 1000),
    fee: Number(data.fee),
    is_close: isClose,
    protocol: PerpsProtocolKeys.HYPERLIQUID,
    is_open: isOpen,
    price: Number(data.px),
    size_delta: Number(data.sz) * Number(data.px) * (isIncrease ? 1 : -1),
    tx_hash: data.hash,
    type: isIncrease ? "INCREASE" : "DECREASE",

    // Unavailable
    funding: null,
    leverage: null,
    block_number: null,
    average_price: null,
    is_limit_order: null,
    collateral_delta: null,
    collateral_token: null,
  }

  return tradeAction
}

function getAllTokens(
  trades: Record<string, [HyperLiquidTrade, UserFill[]]>,
  assetPositions: AssetPosition[]
): string[] {
  const coins = new Set<string>()

  Object.entries(trades).forEach(([_, [trade]]) => coins.add(trade.coin))

  assetPositions.forEach((assetPos) => coins.add(assetPos.position.coin))

  return Array.from(coins)
}

function convertHyperStats(data: HyperStats, closedOrders: Trade[], address: string): TraderStats {
  let wins = 0
  let losses = 0
  let totalGain = 0
  let totalLoss = 0

  data.all_trades.forEach((trade) => {
    if (trade.pnl > 0) {
      wins += 1
      totalGain += trade.pnl
    } else {
      losses += 1
      totalLoss += trade.pnl
    }
  })

  const pnl = data.completed_trade_pnl.net
  const totalVol = closedOrders.reduce((acc, trade) => acc + trade.size, 0)

  return {
    protocol: PerpsProtocolKeys.HYPERLIQUID,
    protocols: [PerpsProtocolKeys.HYPERLIQUID],
    wallet_address: address,
    tier: Tier.ALL_TIME,
    pnl,
    total_gain: totalGain,
    total_loss: totalLoss,
    avg_volume: totalVol / closedOrders.length,
    roi: (pnl / totalVol) * 100,
    trade_count: data.all_trades.length,
    wins,
    losses,
    win_rate: wins / data.all_trades.length,
    avg_duration: data.duration_stats.avg_duration_minutes,
    first_open_trade: data.start_date ? toTimestamp(data.start_date) : null,
    last_closed_trade: data.end_date ? toTimestamp(data.end_date) : null,
    has_open_trade: false,
    profit_rate: Number((totalGain / totalVol) * 100),

    // TODO
    long_positions: null,
    short_positions: null,
    long_short_ratio: null,

    // Unavailable
    min_roi: null,
    max_roi: null,
    pnl_ratio: null,
    avg_leverage: null,
    min_leverage: null,
    max_leverage: null,
    min_duration: null,
    max_duration: null,
    max_drawdown: null,
    profit_factor: null,
    win_loss_ratio: null,
    order_pos_ratio: null,
    max_drawdown_pnl: null,
    number_followers: null,
  }
}

function convertHyperLiquidTrade(
  trade: HyperLiquidTrade | AssetPosition,
  fills: UserFill[],
  address: string,
  tokensMetadata: Record<string, TokenMetadata>
): Trade {
  const isOpen = "position" in trade
  const fee = fills.reduce((acc, action) => acc + Number(action.fee), 0)
  const avgPrice = fills.reduce((acc, action) => acc + Number(action.px), 0) / fills.length

  const baseTrade = {
    wallet_address: address,
    protocol: PerpsProtocolKeys.HYPERLIQUID,
    collateral_token: "USDC",
    average_price: avgPrice,
    order_count: fills.length,

    // Unavailable
    roi: null,
    close_block_number: null,
    order_increase_count: null,
    order_decrease_count: null,
    collateral: null,
    duration_in_second: null,
    open_block_number: null,
  }

  if (isOpen) {
    const position = trade.position

    const startTime = Math.floor((fills[0]?.time ?? 0) / 1000)
    const endTime = Math.floor((fills[fills.length - 1]?.time ?? 0) / 1000)

    return {
      ...baseTrade,
      id: `${position.coin}_${startTime}_${endTime}`,
      entry_price: Number(position.entryPx),
      fee,
      funding: Number(position.cumFunding.allTime),
      index_token: getIndexToken(position.coin, avgPrice, tokensMetadata[position.coin]),
      is_long: Number(position.szi) > 0,
      leverage: position.leverage.value,
      liquidation_price: position.liquidationPx ? Number(position.liquidationPx) : 0,
      open_block_time: startTime,
      unrealised_pnl: Number(position.unrealizedPnl),
      size: Number(position.positionValue),
      status: TradeStatus.OPEN,

      // Unavailable
      is_win: null,
      realised_pnl: null,
      close_block_time: null,
    }
  } else {
    const size = fills.reduce(
      (acc, action) =>
        action.side === HyperLiquidSide.LONG ? acc + Number(action.sz) * Number(action.px) : acc,
      0
    )

    return {
      ...baseTrade,
      id: `${trade.coin}_${trade.start_time}_${trade.end_time}`,
      close_block_time: toTimestamp(trade.end_time),
      entry_price: Number(fills[0]?.px),
      fee,
      index_token: getIndexToken(trade.coin, avgPrice, tokensMetadata[trade.coin]),
      is_long: trade.direction === "Long",
      is_win: trade.net_pnl > 0,
      open_block_time: toTimestamp(trade.start_time),
      realised_pnl: Number(trade.net_pnl),
      size,
      status: TradeStatus.CLOSE,
      fills: trade.num_fills,

      // Unavailable
      funding: null,
      leverage: null,
      unrealised_pnl: null,
      liquidation_price: null,
    }
  }
}

function getIndexToken(coin: string, avgPrice: number, tokenMetadata?: TokenMetadata) {
  return {
    denom: coin,
    id: coin,
    image: tokenMetadata?.image ?? undefined,
    name: tokenMetadata?.name ?? coin,
    price: avgPrice,
    price_24h_change: 0,
  }
}

export default useHyperliquidQuery
