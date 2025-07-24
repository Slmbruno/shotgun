import * as hl from "@nktkas/hyperliquid"

import { Tier, Trade, TradeAction, TraderStats, TradeStatus } from "@shotgun/types"
import { TokenPerformance } from "@shotgun/types/perps"
import { PerpsProtocolKeys } from "@shotgun/types/protocols"

import { fetchTokensMetadata, TokenMetadata } from "./fetchTokensMetadata"
import { getUserFills } from "./getUserFills"

function formatOpenTrade(
  assetPos: hl.AssetPosition,
  fills: hl.Fill[],
  walletAddress: `0x${string}`,
  metaAndAssetCtxs: hl.PerpsMetaAndAssetCtxs,
  tokensMetadata: Record<string, TokenMetadata>
): Trade | null {
  if (fills.length === 0) return null

  const first = fills[0]
  const last = fills[fills.length - 1]

  if (!first || !last) return null

  const position = assetPos.position
  const coin = position.coin

  const currPriceIdx = metaAndAssetCtxs[0].universe.findIndex((table) => table.name === coin)
  const currPrice = metaAndAssetCtxs[1][currPriceIdx]?.markPx
  const fee = fills.reduce((acc, f) => acc + Number(f.fee), 0)
  const avgPrice = fills.reduce((acc, f) => acc + Number(f.px), 0) / fills.length

  const trade: Trade = {
    id: `${position.coin}_${first.time}_${last.time}`,
    wallet_address: walletAddress,
    protocol: PerpsProtocolKeys.HYPERLIQUID,
    average_price: avgPrice,
    order_count: fills.length,
    entry_price: Number(position.entryPx),
    fee,
    roi: null,
    unrealised_roi: (Number(position.unrealizedPnl) / Number(position.marginUsed)) * 100,
    open_block_time: first.time / 1000, // TODO: check if this removes necessary precision
    close_block_time: null,
    funding: Number(position.cumFunding.allTime),
    index_token: {
      denom: coin,
      id: coin,
      image: tokensMetadata[coin]?.image ?? undefined,
      name: tokensMetadata[coin]?.name ?? coin,
      price: currPrice ? Number(currPrice) : null,
      price_24h_change: 0, // TODO :check if this is required
    },
    is_long: Number(position.szi) > 0,
    is_win: null,
    leverage: position.leverage.value,
    liquidation_price: position.liquidationPx ? Number(position.liquidationPx) : 0,
    realised_pnl: null,
    unrealised_pnl: Number(position.unrealizedPnl),
    size: Number(position.szi) /*  * Number(position.entryPx) */, // TODO : check if this is correct
    uiSize: Math.abs(Number(position.szi)),
    status: TradeStatus.OPEN,

    // Unavailable
    close_block_number: null,
    order_increase_count: null,
    order_decrease_count: null,
    collateral_token: "",
    collateral: null,
    open_block_number: null,
  }
  return trade
}

function formatClosedTrade(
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
    unrealised_roi: null,
    open_block_time: first.time / 1000, // TODO: check if this removes necessary precision
    close_block_time: last.time / 1000, // TODO: check if this removes necessary precision
    index_token: {
      denom: coin,
      id: coin,
      image: tokensMetadata[coin]?.image,
      name: tokensMetadata[coin]?.name ?? coin,
      price: Number(first.px),
      price_24h_change: 0, // TODO :check if this is required
    },
    is_long: trade.is_long ?? false,
    is_win: netPnl > 0,
    realised_pnl: netPnl,
    unrealised_pnl: null,
    size: /* trade.position ?? */ size, // TODO : check if position is correct
    uiSize: /* trade.position ?? */ Math.abs(size), // TODO : check if position is correct
    status: TradeStatus.CLOSE,
    fills: fills.length,

    // Unavailable
    funding: null,
    leverage: null,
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

type RawTrade = {
  fills?: hl.Fill[]
  start_time: number | null
  position: number
  is_long: boolean | null
}

// Group and summarize trades from all fills
async function buildTradeSummaries(
  fills: hl.Fill[],
  assetPositions: hl.AssetPosition[],
  address: `0x${string}`,
  apiBaseUrl: string,
  metaAndAssetCtxs: hl.PerpsMetaAndAssetCtxs
): Promise<{
  trades: { open: Trade[]; closed: Trade[] }
  fillsByTrade: Record<string, hl.Fill[]>
}> {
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

  const closedTrades: Trade[] = []
  const openTrades: Trade[] = []

  const fillsByTrade: Record<string, hl.Fill[]> = {}
  const openTradesFills: Record<string, hl.Fill[]> = {}

  // Iterate through fills for each coin/token
  for (const coinFills of Object.values(fillsByCoin)) {
    let currTrade: RawTrade = {
      fills: [],
      start_time: null,
      position: 0,
      is_long: null,
    }

    // Process fills in chronological order
    for (const fill of coinFills.sort((a, b) => a.time - b.time)) {
      let fillMatched = false
      const size = Number(fill.sz)

      const isOpening = fill.dir.includes("Open")
      const isLong = fill.dir.includes("Long")

      // If starting a new position (startPosition = 0 and opening a new trade)
      if (Number(fill.startPosition) === 0 && isOpening) {
        // If there was a previous trade, finalize it and add to closed trades
        if (currTrade.fills && currTrade.fills.length > 0) {
          fillMatched = true //TODO: check if this is correct

          const trade = formatClosedTrade(currTrade, address, tokensMetadata)

          if (trade) {
            closedTrades.push(trade) // This is a closed trade since we have all fills from open to close
            fillsByTrade[trade.id] = currTrade.fills
          }
        }

        // Start tracking new trade
        currTrade = {
          fills: [fill],
          start_time: fill.time,
          position: size,
          is_long: isLong,
        }
        // If continuing existing trade (same direction - long/short)
      } else if (
        currTrade.fills &&
        currTrade.fills.length > 0 &&
        ((isLong && currTrade.is_long) || (!isLong && !currTrade.is_long))
      ) {
        fillMatched = true
        currTrade.fills.push(fill)
        currTrade.position += isOpening ? size : -size

        // If position is effectively zero (accounting for dust), close the trade
        if (Math.abs(currTrade.position) < 1e-4) {
          const trade = formatClosedTrade(currTrade, address, tokensMetadata)

          if (trade) {
            closedTrades.push(trade) // This is a closed trade since position is zero
            fillsByTrade[trade.id] = currTrade.fills
          }

          // Reset current trade tracking
          currTrade = {
            fills: [],
            start_time: null,
            position: 0,
            is_long: null,
          }
        }
      }

      // If fill doesn't match any existing trade, add it to open trades fills
      if (!fillMatched) {
        const currentFills = openTradesFills[fill.coin]

        if (!currentFills) {
          openTradesFills[fill.coin] = [fill]
        } else {
          currentFills.push(fill)
        }
      }
    }
  }

  assetPositions
    .map((assetPos) => {
      const fills = openTradesFills[assetPos.position.coin]

      if (!fills) return null

      const trade = formatOpenTrade(assetPos, fills, address, metaAndAssetCtxs, tokensMetadata)

      if (trade) {
        openTrades.push(trade)
        fillsByTrade[trade.id] = fills
      }

      return trade
    })
    .filter((trade) => trade !== null)

  return {
    trades: {
      open: openTrades,
      closed: closedTrades.sort((a, b) => (b.close_block_time ?? 0) - (a.close_block_time ?? 0)),
    },
    fillsByTrade,
  }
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

const getBias = (trades: Trade[]) => {
  let longs = 0
  let shorts = 0

  trades.forEach((trade) => {
    if (trade.is_long) {
      longs += 1
    } else {
      shorts += 1
    }
  })

  const bias = {
    longPercentage: (longs / trades.length) * 100,
    shortPercentage: (shorts / trades.length) * 100,
  }

  return bias
}

const getActionsByTrade = (
  trades: { open: Trade[]; closed: Trade[] },
  fillsByTrade?: Record<string, hl.Fill[]>
) => {
  const actionsByTrade: Record<string, TradeAction[]> = {}

  trades.closed.forEach((trade) => {
    const fills = fillsByTrade?.[trade.id] ?? []

    actionsByTrade[trade.id] = fills.map((fill, index) =>
      formatFill(fill, trade, index === fills.length - 1, index === 0)
    )
  })

  trades.open.forEach((trade) => {
    const fills = fillsByTrade?.[trade.id] ?? []

    actionsByTrade[trade.id] = fills.map((fill, index) =>
      formatFill(fill, trade, index === fills.length - 1, false)
    )
  })

  return actionsByTrade
}

export function formatFill(data: hl.Fill, trade: Trade, isOpen: boolean, isClose: boolean) {
  let isIncrease = false

  if (trade.is_long) {
    isIncrease = data.side === "B"
  } else {
    isIncrease = data.side === "A"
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

export type HyperliquidData = {
  trades: { open: Trade[]; closed: Trade[] }
  bias: { longPercentage: number; shortPercentage: number }
  traderStats: TraderStats
  topAssets: Record<string, TokenPerformance>
  fills: hl.Fill[]
  fillsByTrade: Record<string, hl.Fill[]>
  actionsByTrade: Record<string, TradeAction[]>
}

const transport = new hl.HttpTransport()
const infoClient = new hl.InfoClient({ transport })

export async function fetchHyperliquidData(
  address: `0x${string}`,
  apiBaseUrl: string
): Promise<HyperliquidData> {
  const metaAndAssetCtxs = await infoClient.metaAndAssetCtxs()
  const clearingHouseState = await infoClient.clearinghouseState({ user: address })

  const userFills = await getUserFills(address)

  const { trades, fillsByTrade } = await buildTradeSummaries(
    userFills,
    clearingHouseState.assetPositions,
    address,
    apiBaseUrl,
    metaAndAssetCtxs
  )
  const bias = getBias(trades.closed)
  const statsByAsset = getTopAssets(trades.closed)
  const traderStats = getTraderStats(trades.closed, address)
  const actionsByTrade = getActionsByTrade(trades, fillsByTrade)

  return {
    trades,
    bias,
    traderStats,
    fills: userFills,
    topAssets: statsByAsset,
    fillsByTrade,
    actionsByTrade,
  }
}
