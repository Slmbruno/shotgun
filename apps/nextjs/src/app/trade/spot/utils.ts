import { OrderType } from "@shotgun/types/execution"
import { PortfolioToken } from "@shotgun/types/portfolio"
import { SpotTransaction } from "@shotgun/types/spot"
import { Market, MarketInfo, marketInfoMap } from "@shotgun/types/trenches"
import { TokenInfo, TokenStats, TopTrader } from "@shotgun/types/trending"

export const DEFAULT_TOKEN_ADDRESS = "9BB6NFEcjBCtnNLFko2FqVQBq8HHM13kCyYcdQbgpump"

export type SHOTGUN_RESOLUTIONS =
  | "1s"
  | "5s"
  | "15s"
  | "1m"
  | "3m"
  | "5m"
  | "15m"
  | "30m"
  | "1h"
  | "2h"
  | "4h"
  | "6h"
  | "8h"
  | "12h"
  | "1d"
  | "3d"
  | "1w"
  | "1mn"

export const INTERVAL_SEC_TO_STRING: Record<number, SHOTGUN_RESOLUTIONS> = {
  1: "1s",
  5: "5s",
  15: "15s",
  60: "1m",
  180: "3m",
  300: "5m",
  900: "15m",
  1800: "30m",
  3600: "1h",
  7200: "2h",
  14400: "4h",
  28800: "8h",
  43200: "12h",
  86400: "1d",
  259200: "3d",
  604800: "1w",
  2592000: "1mn",
}

export const INTERVAL_STRING_TO_SEC: Record<SHOTGUN_RESOLUTIONS, number> = Object.fromEntries(
  Object.entries(INTERVAL_SEC_TO_STRING).map(([sec, str]) => [str, Number(sec)])
) as Record<SHOTGUN_RESOLUTIONS, number>

export function createNewTrader(
  tx: SpotTransaction,
  realTimeTokenInfo: TokenInfo | null,
  holder: boolean
): TopTrader | null {
  // If initial tx is Sell when creating a new trader, the trader is not a Holder (remaining = 0)
  if (tx.kind === OrderType.SELL && !holder) return null

  if (!realTimeTokenInfo) {
    throw new Error("realTimeTokenInfo is null")
  }

  const isBuy = tx.kind === OrderType.BUY
  const pool = realTimeTokenInfo.pool
  const pnl = isBuy ? tx.amount * tx.price.usd : -tx.amount * tx.price.usd

  return {
    address: tx.wallet,
    remaining: isBuy ? tx.amount : 0,
    remaining_percent: isBuy ? (tx.amount / pool.supply) * 100 : 0,
    bought: isBuy ? tx.amount : 0,
    sold: isBuy ? 0 : tx.amount,
    bought_usd: isBuy ? tx.volume.usd : 0,
    sold_usd: isBuy ? 0 : tx.volume.usd,
    pnl,
    roi: pnl / tx.volume.usd,
    buys: isBuy ? 1 : 0,
    sells: isBuy ? 0 : 1,
    txns: 1,
    tag: null,
    tokenInfo: {
      // TODO: check if more updates are needed
      ...realTimeTokenInfo,
      pool: {
        ...realTimeTokenInfo.pool,
        price: tx.price.usd,
        market_cap: tx.price.usd * pool.supply,
        volume: tx.volume.usd,
        supply: pool.supply,
        txns: pool.txns + 1,
        buys: pool.buys + (isBuy ? 1 : 0),
        sells: pool.sells + (isBuy ? 0 : 1),
      },
    },
    price: tx.price.usd,
    supply: realTimeTokenInfo.pool.supply,
  }
}

export const getMarketData = (market: Market | undefined): MarketInfo => {
  if (!market) {
    return marketInfoMap[Market.UNKNOWN]
  }

  // eslint-disable-next-line @typescript-eslint/no-unnecessary-condition
  if (!marketInfoMap[market]) {
    return marketInfoMap[Market.UNKNOWN]
  }

  return marketInfoMap[market]
}

export function formatTokenAmount(amount: number, decimals: number): number {
  return Number(amount.toFixed(decimals))
}

export function updateHolderWithTransaction(trader: TopTrader, tx: SpotTransaction): TopTrader {
  const decimals = trader.tokenInfo?.metadata.decimals ?? 0

  if (tx.kind === OrderType.BUY) {
    const newPnl = trader.pnl + tx.volume.usd
    const newRoi = (newPnl / trader.bought_usd) * 100
    const newRemaining = formatTokenAmount(trader.remaining + tx.amount, decimals)
    const newRemainingPercent = (newRemaining / (trader.supply ?? 0)) * 100

    return {
      ...trader,
      price: tx.price.usd,
      bought: formatTokenAmount(trader.bought + tx.amount, decimals),
      bought_usd: trader.bought_usd + tx.volume.usd,
      txns: trader.txns + 1,
      buys: trader.buys + 1,
      pnl: newPnl,
      roi: newRoi,
      remaining: newRemaining,
      remaining_percent: newRemainingPercent,
    }
  }

  const newRemaining = formatTokenAmount(trader.remaining - tx.amount, decimals)
  const newRemainingPercent = (newRemaining / (trader.supply ?? 0)) * 100

  const newPnl = trader.pnl - tx.volume.usd
  const newRoi = (newPnl / trader.bought_usd) * 100

  return {
    ...trader,
    price: tx.price.usd,
    sold: formatTokenAmount(trader.sold + tx.amount, decimals),
    sold_usd: trader.sold_usd + tx.volume.usd,
    txns: trader.txns + 1,
    sells: trader.sells + 1,
    pnl: newPnl,
    roi: newRoi,
    remaining: newRemaining,
    remaining_percent: newRemainingPercent,
  }
}

export function updateVolumeInsightsWithTx(stats: TokenStats, tx: SpotTransaction): TokenStats {
  const isBuy = tx.kind === OrderType.BUY

  return {
    txns: stats.txns + 1,
    buys: stats.buys + (isBuy ? 1 : 0),
    sells: stats.sells + (!isBuy ? 1 : 0),
    bought: stats.bought + (isBuy ? tx.amount : 0),
    sold: stats.sold + (!isBuy ? tx.amount : 0),
    volume: stats.volume + (isBuy ? tx.volume.usd : -tx.volume.usd),
    volume_24h: stats.volume_24h + (isBuy ? tx.volume.usd : -tx.volume.usd),
    price: tx.price.usd,
    price_change: stats.price_change,
    net_volume: stats.net_volume + (isBuy ? tx.volume.usd : -tx.volume.usd),
  }
}
export const updateTokenStatsWithTx = (
  tx: SpotTransaction,
  stats?: PortfolioToken
): PortfolioToken => {
  const isBuy = tx.kind === OrderType.BUY

  if (!stats) {
    if (isBuy) {
      return {
        total_invested: tx.volume.usd,
        sold_usd: 0,
        realized: 0,
        roi: 0,
        held: tx.amount,
        holding: tx.amount,
        sold: 0,
        total_sold: 0,
        average_buy_amount: tx.volume.usd,
        cost_basis: tx.volume.usd / tx.amount,
        buy_transactions: 1,
        current_value: tx.amount * tx.price.usd,
        first_buy_time: tx.time,
        last_buy_time: tx.time,
        last_sell_time: 0,
        last_trade_time: tx.time,
        sell_transactions: 0,
        total: 0,
        total_transactions: 1,
        unrealized: 0,
        unrealized_roi: 0,
        decimals: null,
      }
    }

    return {
      total_invested: 0,
      sold_usd: tx.volume.usd,
      realized: tx.volume.usd,
      holding: 0,
      sold: tx.amount,
      total_sold: tx.volume.usd,
      average_buy_amount: 0,
      cost_basis: 0,
      buy_transactions: 0,
      current_value: 0,
      first_buy_time: 0,
      held: tx.amount,
      last_buy_time: 0,
      last_sell_time: tx.time,
      last_trade_time: tx.time,
      roi: 0,
      sell_transactions: 1,
      total: tx.volume.usd,
      total_transactions: 1,
      unrealized: 0,
      unrealized_roi: 0,
      decimals: null,
    }
  }

  const prevHolding = stats.holding
  const prevHeld = stats.held

  // Remaining inventory cost
  let remaining_cost = prevHolding > 0 ? stats.cost_basis * prevHolding : 0

  let holding = prevHolding
  let held = prevHeld
  let total_invested = stats.total_invested
  let sold = stats.sold
  let sold_usd = stats.sold_usd
  let total_sold = stats.total_sold
  let buy_transactions = stats.buy_transactions
  let sell_transactions = stats.sell_transactions
  let realized = stats.realized

  // Track buy volume for avg
  let lifetime_invested_for_avg = stats.average_buy_amount * buy_transactions

  if (isBuy) {
    holding += tx.amount
    held += tx.amount
    total_invested += tx.volume.usd
    buy_transactions += 1
    lifetime_invested_for_avg += tx.volume.usd

    remaining_cost += tx.volume.usd
  } else {
    const amountToSell = Math.min(tx.amount, prevHolding)
    const avgCostBefore = prevHolding > 0 ? remaining_cost / prevHolding : 0
    const proceeds = tx.price.usd * amountToSell

    holding -= amountToSell
    sold += amountToSell
    sold_usd += proceeds
    total_sold += proceeds
    sell_transactions += 1

    realized += proceeds - avgCostBefore * amountToSell
    remaining_cost -= avgCostBefore * amountToSell

    if (holding <= 0 || remaining_cost < 1e-12) {
      holding = 0
      remaining_cost = 0
    }
  }

  const cost_basis = holding > 0 ? remaining_cost / holding : 0
  const current_value = holding * tx.price.usd
  const unrealized = current_value - remaining_cost
  const total = realized + unrealized

  const average_buy_amount = buy_transactions > 0 ? lifetime_invested_for_avg / buy_transactions : 0

  const unrealized_roi = remaining_cost > 0 ? (unrealized / remaining_cost) * 100 : 0

  return {
    ...stats,
    holding,
    held,
    sold,
    sold_usd,
    total_invested,
    total_sold,
    buy_transactions,
    sell_transactions,
    realized,
    cost_basis,
    current_value,
    unrealized,
    unrealized_roi,
    total,
    average_buy_amount,
    last_trade_time: tx.time,
    last_buy_time: isBuy ? tx.time : stats.last_buy_time,
    last_sell_time: !isBuy ? tx.time : stats.last_sell_time,
    total_transactions: stats.total_transactions + 1,
  }
}
