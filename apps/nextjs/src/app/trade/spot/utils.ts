import { SpotTransaction } from "@shotgun/types/spot"
import { TokenInfo, TopTrader } from "@shotgun/types/trending"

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
  transaction: SpotTransaction,
  realTimeTokenInfo: TokenInfo | null,
  holder: boolean
): TopTrader | null {
  // If initial tx is Sell when creating a new trader, the trader is not a Holder (remaining = 0)
  if (transaction.kind === "sell" && !holder) return null

  if (!realTimeTokenInfo) {
    throw new Error("realTimeTokenInfo is null")
  }

  return {
    address: transaction.wallet,
    remaining: transaction.kind === "buy" ? transaction.amount : 0,
    remaining_percent:
      transaction.kind === "buy" ? (transaction.amount / realTimeTokenInfo.pool.supply) * 100 : 0,
    bought: transaction.kind === "buy" ? transaction.amount : 0,
    sold: transaction.kind === "sell" ? transaction.amount : 0,
    bought_usd: transaction.kind === "buy" ? transaction.volume_usd : 0,
    sold_usd: transaction.kind === "sell" ? transaction.volume_usd : 0,
    pnl: transaction.kind === "buy" ? transaction.amount : -transaction.amount,
    roi: transaction.kind === "buy" ? transaction.volume_usd : -transaction.volume_usd,
    buys: transaction.kind === "buy" ? 1 : 0,
    sells: transaction.kind === "sell" ? 1 : 0,
    txns: 1,
    tag: null,
    tokenInfo: {
      // TODO: check if more updates are needed
      ...realTimeTokenInfo,
      pool: {
        ...realTimeTokenInfo.pool,
        price: transaction.price_usd,
        market_cap: transaction.market_cap_usd,
        volume: transaction.volume_usd,
        liquidity: transaction.market_cap_usd,
        supply: realTimeTokenInfo.pool.supply,
        txns: realTimeTokenInfo.pool.txns + 1,
        buys: realTimeTokenInfo.pool.buys + (transaction.kind === "buy" ? 1 : 0),
        sells: realTimeTokenInfo.pool.sells + (transaction.kind === "sell" ? 1 : 0),
      },
    },
    price: transaction.price_usd,
    supply: realTimeTokenInfo.pool.supply,
  }
}

export function updateHolderWithTransaction<T extends TopTrader>(
  holder: T,
  transaction: SpotTransaction
): T {
  if (transaction.kind === "buy") {
    const newPnl = holder.pnl + transaction.volume_usd
    const newRoi = (newPnl / holder.bought_usd) * 100
    const newRemaining = holder.remaining + transaction.amount
    const newRemainingPercent = (newRemaining / (holder.supply ?? 0)) * 100

    return {
      ...holder,
      bought: holder.bought + transaction.amount,
      bought_usd: holder.bought_usd + transaction.volume_usd,
      txns: holder.txns + 1,
      buys: holder.buys + 1,
      pnl: newPnl,
      roi: newRoi,
      remaining: newRemaining,
      remaining_percent: newRemainingPercent,
    }
  }

  const newRemaining = holder.remaining - transaction.amount
  const newRemainingPercent = (newRemaining / (holder.supply ?? 0)) * 100

  const newPnl = holder.pnl - transaction.volume_usd
  const newRoi = (newPnl / holder.bought_usd) * 100

  return {
    ...holder,
    sold: holder.sold + transaction.amount,
    sold_usd: holder.sold_usd + transaction.volume_usd,
    txns: holder.txns + 1,
    sells: holder.sells + 1,
    pnl: newPnl,
    roi: newRoi,
    remaining: newRemaining,
    remaining_percent: newRemainingPercent,
  }
}
