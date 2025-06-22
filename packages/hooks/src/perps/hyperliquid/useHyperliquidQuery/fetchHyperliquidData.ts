import * as hl from "@nktkas/hyperliquid"

import { Tier, Trade, TraderStats, TradeStatus } from "@shotgun/types"
import { TokenPerformance } from "@shotgun/types/perps"
import { PerpsProtocolKeys } from "@shotgun/types/protocols"

import { fetchTokensMetadata, TokenMetadata } from "./fetchTokensMetadata"
import { getUserFills } from "./getUserFills"

type RawTrade = {
  fills?: hl.Fill[]
  start_time: number | null
  position: number
  is_long: boolean | null
}

function formatTrade(
  trade: RawTrade,
  walletAddress: `0x${string}`,
  tokensMetadata: Record<string, TokenMetadata>
): Trade | null {
  if (!trade.fills || trade.fills.length === 0) return null

  const fills = trade.fills

  if (fills.length === 0) return null

  const first = fills[0]
  const last = fills[fills.length - 1]

  if (!first || !last) return null

  const coin = first.coin

  const avgPrice = fills.reduce((acc, f) => acc + Number(f.px), 0) / fills.length
  const pnl = fills.reduce((acc, f) => acc + parseFloat(f.closedPnl), 0)
  const fee = fills.reduce((acc, f) => acc + parseFloat(f.fee), 0)
  const size = fills.reduce(
    (acc, f) => (f.side === "B" ? acc + Number(f.sz) * Number(f.px) : acc),
    0
  )

  const netPnl = pnl - fee
  const roi = (netPnl / size) * 100

  const summarizedTrade: Trade = {
    id: `${coin}_${first.time}_${last.time}`,
    wallet_address: walletAddress,
    protocol: PerpsProtocolKeys.HYPERLIQUID,
    average_price: avgPrice,
    order_count: fills.length,
    entry_price: Number(first.px),
    fee,
    roi,
    open_block_time: first.time / 1000, // TODO: check if this removes necessary precision
    close_block_time: last.time / 1000, // TODO: check if this removes necessary precision
    index_token: {
      denom: coin,
      id: coin,
      image: tokensMetadata[coin]?.image,
      name: coin,
      price: Number(first.px),
      price_24h_change: 0, // TODO
    },
    is_long: trade.is_long ?? false,
    is_win: netPnl > 0,
    realised_pnl: netPnl,
    size: /* trade.position ?? */ size, // TODO : check if position is correct
    status: TradeStatus.CLOSE, // TODO : check if  is correct
    fills: fills.length,

    // Unavailable
    funding: null,
    leverage: null,
    unrealised_pnl: null,
    liquidation_price: null,
    open_block_number: null,
    close_block_number: null,
    order_increase_count: null,
    order_decrease_count: null,
    collateral_token: "",
    collateral: null,
  }

  return summarizedTrade
}

// Group and summarize trades from all fills
async function buildTradeSummaries(
  fills: hl.Fill[],
  address: `0x${string}`,
  apiBaseUrl: string
): Promise<Trade[]> {
  const fillsByCoin: Record<string, hl.Fill[]> = {}

  for (const fill of fills) {
    const coin = fill.coin

    if (coin.startsWith("@") || coin === "PURR/USDC") continue

    if (!fillsByCoin[coin]) {
      fillsByCoin[coin] = []
    }

    fillsByCoin[coin].push({ ...fill, time: fill.time })
  }

  const tokensMetadata = await fetchTokensMetadata(apiBaseUrl, Object.keys(fillsByCoin))

  const trades: Trade[] = []

  for (const coinFills of Object.values(fillsByCoin)) {
    let currentTrade: RawTrade = {
      fills: [],
      start_time: null,
      position: 0,
      is_long: null,
    }

    for (const fill of coinFills.sort((a, b) => a.time - b.time)) {
      const size = Number(fill.sz)

      const isOpening = fill.dir.includes("Open")
      const isLong = fill.dir.includes("Long")

      if (Number(fill.startPosition) === 0 && isOpening) {
        if (currentTrade.fills && currentTrade.fills.length > 0) {
          const summary = formatTrade(currentTrade, address, tokensMetadata)

          if (summary) trades.push(summary)
        }

        currentTrade = {
          fills: [fill],
          start_time: fill.time,
          position: size,
          is_long: isLong,
        }
      } else if (
        currentTrade.fills &&
        currentTrade.fills.length > 0 &&
        ((isLong && currentTrade.is_long) || (!isLong && !currentTrade.is_long))
      ) {
        currentTrade.fills.push(fill)
        currentTrade.position += isOpening ? size : -size

        if (Math.abs(currentTrade.position) < 1e-4) {
          const summary = formatTrade(currentTrade, address, tokensMetadata)

          if (summary) trades.push(summary)

          currentTrade = {
            fills: [],
            start_time: null,
            position: 0,
            is_long: null,
          }
        }
      }
    }
  }

  return trades.sort((a, b) => (b.close_block_time ?? 0) - (a.close_block_time ?? 0))
}

function getTopAssets(trades: Trade[]): Record<string, TokenPerformance> {
  if (trades.length === 0) {
    return {}
  }

  const tradesByToken: Record<string, Trade[]> = {}

  for (const trade of trades) {
    const denom = trade.index_token.denom

    if (!tradesByToken[denom]) {
      tradesByToken[denom] = []
    }

    tradesByToken[denom].push(trade)
  }

  const topAssets: Record<string, TokenPerformance> = {}

  for (const [denom, trades] of Object.entries(tradesByToken)) {
    const totalPnl = trades.reduce((sum, t) => sum + (t.realised_pnl || 0), 0)
    // const totalFees = trades.reduce((sum, t) => sum + t.fee, 0)
    const roi = trades.reduce((sum, t) => sum + (t.roi || 0), 0) / trades.length
    const firstTrade = trades[0]
    const avgVolume = trades.reduce((sum, t) => sum + (t.size || 0), 0) / trades.length
    const avgLeverage = trades.reduce((sum, t) => sum + (t.leverage || 0), 0) / trades.length

    if (!firstTrade) continue

    const tokenData = firstTrade.index_token

    topAssets[denom] = {
      token: tokenData,
      // fees: totalFees,
      protocol: PerpsProtocolKeys.HYPERLIQUID,
      wallet_address: firstTrade.wallet_address,
      pnl: totalPnl,
      trade_count: trades.length,
      token_denom: denom,
      roi,
      avg_volume: avgVolume,
      avg_leverage: avgLeverage,
    }
  }

  const sortedAssets = Object.entries(topAssets)
    .sort(([, a], [, b]) => b.pnl - a.pnl)
    .reduce((acc, [k, v]) => ({ ...acc, [k]: v }), {})

  return sortedAssets
}

function getTraderStats(trades: Trade[], address: string): TraderStats {
  let wins = 0
  let losses = 0
  let totalGain = 0
  let totalLoss = 0

  const durations = trades
    .map((t) => (t.close_block_time ?? 0) - (t.open_block_time ?? 0))
    .sort((a, b) => a - b)

  trades.forEach((trade) => {
    if (trade.realised_pnl && trade.realised_pnl > 0) {
      wins += 1
      totalGain += trade.realised_pnl
    } else {
      losses += 1
      totalLoss += trade.realised_pnl ?? 0
    }
  })

  const longs = trades.filter((t) => t.is_long).length
  const shorts = trades.filter((t) => !t.is_long).length
  const totalFees = trades.reduce((sum, t) => sum + t.fee, 0)
  const totalVol = trades.reduce((acc, trade) => acc + trade.size, 0)
  const totalPnl = trades.reduce((sum, t) => sum + (t.realised_pnl || 0), 0)

  const firstTrade = trades[0]
  const lastTrade = trades[trades.length - 1]

  const pnl = totalPnl - totalFees

  return {
    protocols: [PerpsProtocolKeys.HYPERLIQUID],
    wallet_address: address,
    tier: Tier.ALL_TIME,
    pnl,
    total_gain: totalGain,
    total_loss: totalLoss,
    avg_volume: totalVol / trades.length,
    roi: (pnl / totalVol) * 100,
    trade_count: trades.length,
    wins,
    losses,
    win_rate: wins / trades.length,
    avg_duration: durations.reduce((a, b) => a + b, 0) / durations.length,
    first_open_trade: firstTrade?.open_block_time ?? null,
    last_closed_trade: lastTrade?.close_block_time ?? null,
    profit_rate: Number((totalGain / totalVol) * 100),
    has_open_trade: false,

    long_positions: longs,
    short_positions: shorts,
    long_short_ratio: longs / shorts,

    // TODO: check if there is a way to get these values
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

export type HyperliquidData = {
  closedTrades: Trade[]
  traderStats: TraderStats
  topAssets: Record<string, TokenPerformance>
  fills: hl.Fill[]
}

export async function fetchHyperliquidData(
  address: `0x${string}`,
  apiBaseUrl: string
): Promise<HyperliquidData> {
  const userFills = await getUserFills(address)

  const closedTrades = await buildTradeSummaries(userFills, address, apiBaseUrl)

  const statsByAsset = getTopAssets(closedTrades)

  const traderStats = getTraderStats(closedTrades, address)

  return {
    closedTrades,
    traderStats,
    fills: userFills,
    topAssets: statsByAsset,
  }
}
