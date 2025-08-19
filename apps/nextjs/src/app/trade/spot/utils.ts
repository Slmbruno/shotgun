import { PortfolioToken } from "@shotgun/types/portfolio"
import { SpotTransaction } from "@shotgun/types/spot"
import { TokenInfo, TokenStats, TopTrader } from "@shotgun/types/trending"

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
  if (tx.kind === "sell" && !holder) return null

  if (!realTimeTokenInfo) {
    throw new Error("realTimeTokenInfo is null")
  }

  const isBuy = tx.kind === "buy"
  const pool = realTimeTokenInfo.pool
  const pnl = isBuy ? tx.amount * tx.price_usd : -tx.amount * tx.price_usd

  return {
    address: tx.wallet,
    remaining: isBuy ? tx.amount : 0,
    remaining_percent: isBuy ? (tx.amount / pool.supply) * 100 : 0,
    bought: isBuy ? tx.amount : 0,
    sold: isBuy ? 0 : tx.amount,
    bought_usd: isBuy ? tx.volume_usd : 0,
    sold_usd: isBuy ? 0 : tx.volume_usd,
    pnl,
    roi: pnl / tx.volume_usd,
    buys: isBuy ? 1 : 0,
    sells: isBuy ? 0 : 1,
    txns: 1,
    tag: null,
    tokenInfo: {
      // TODO: check if more updates are needed
      ...realTimeTokenInfo,
      pool: {
        ...realTimeTokenInfo.pool,
        price: tx.price_usd,
        market_cap: tx.market_cap_usd,
        volume: tx.volume_usd,
        liquidity: tx.market_cap_usd,
        supply: pool.supply,
        txns: pool.txns + 1,
        buys: pool.buys + (isBuy ? 1 : 0),
        sells: pool.sells + (isBuy ? 0 : 1),
      },
    },
    price: tx.price_usd,
    supply: realTimeTokenInfo.pool.supply,
  }
}

export function formatTokenAmount(amount: number, decimals: number): number {
  return Number(amount.toFixed(decimals))
}

export function updateHolderWithTransaction(trader: TopTrader, tx: SpotTransaction): TopTrader {
  const decimals = trader.tokenInfo?.metadata.decimals ?? 0

  if (tx.kind === "buy") {
    const newPnl = trader.pnl + tx.volume_usd
    const newRoi = (newPnl / trader.bought_usd) * 100
    const newRemaining = formatTokenAmount(trader.remaining + tx.amount, decimals)
    const newRemainingPercent = (newRemaining / (trader.supply ?? 0)) * 100

    return {
      ...trader,
      price: tx.price_usd,
      bought: formatTokenAmount(trader.bought + tx.amount, decimals),
      bought_usd: trader.bought_usd + tx.volume_usd,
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

  const newPnl = trader.pnl - tx.volume_usd
  const newRoi = (newPnl / trader.bought_usd) * 100

  return {
    ...trader,
    price: tx.price_usd,
    sold: formatTokenAmount(trader.sold + tx.amount, decimals),
    sold_usd: trader.sold_usd + tx.volume_usd,
    txns: trader.txns + 1,
    sells: trader.sells + 1,
    pnl: newPnl,
    roi: newRoi,
    remaining: newRemaining,
    remaining_percent: newRemainingPercent,
  }
}

export function updateVolumeInsightsWithTx(stats: TokenStats, tx: SpotTransaction): TokenStats {
  const isBuy = tx.kind === "buy"

  return {
    txns: stats.txns + 1,
    buys: stats.buys + (isBuy ? 1 : 0),
    sells: stats.sells + (!isBuy ? 1 : 0),
    bought: stats.bought + (isBuy ? tx.amount : 0),
    sold: stats.sold + (!isBuy ? tx.amount : 0),
    volume: stats.volume + (isBuy ? tx.volume_usd : -tx.volume_usd),
    volume_24h: stats.volume_24h + (isBuy ? tx.volume_usd : -tx.volume_usd),
    price: tx.price_usd,
    price_change: { ...stats.price_change },
    net_volume: stats.net_volume + (isBuy ? tx.volume_usd : -tx.volume_usd),
  }
}

export const updateTokenStatsWithTx = (
  tx: SpotTransaction,
  stats?: PortfolioToken
): PortfolioToken => {
  let tokenStats = stats

  const isBuy = tx.kind === "buy"

  if (tokenStats === undefined) {
    return {
      total_invested: isBuy ? tx.volume_usd : 0,
      sold_usd: isBuy ? 0 : tx.volume_usd,
      realized: isBuy ? 0 : tx.amount,

      // not relevant
      holding: isBuy ? tx.amount : 0,
      sold: isBuy ? 0 : tx.amount,
      total_sold: isBuy ? 0 : tx.volume_usd,
      average_buy_amount: tx.amount,
      cost_basis: 0,
      buy_transactions: isBuy ? 1 : 0,
      current_value: 0,
      first_buy_time: isBuy ? tx.time : 0,
      held: 0,
      last_buy_time: isBuy ? tx.time : 0,
      last_sell_time: isBuy ? 0 : tx.time,
      last_trade_time: tx.time,
      roi: 0,
      sell_transactions: isBuy ? 0 : 1,
      total: 0,
      total_transactions: 1,
      unrealized: isBuy ? tx.volume_usd : -tx.volume_usd,
      unrealized_roi: 0,
      decimals: null,
    }
  }

  tokenStats = {
    ...tokenStats,
    last_trade_time: tx.time,
    total_transactions: tokenStats.total_transactions + 1,
    ...(isBuy
      ? {
          total_invested: tokenStats.total_invested + tx.volume_usd,

          // not relevant
          buy_transactions: tokenStats.buy_transactions + 1,
          last_buy_time: tx.time,
        }
      : {
          sold_usd: tokenStats.sold_usd + tx.volume_usd,
          realized: tokenStats.realized + tx.amount,

          // not relevant
          sell_transactions: tokenStats.sell_transactions + 1,
          sold: tokenStats.sold + tx.amount,
          total_sold: tokenStats.total_sold + tx.volume_usd,
          last_sell_time: tx.time,
        }),
  }

  console.log("[UPDATE USER STATS]: ", tokenStats)

  return tokenStats
}
