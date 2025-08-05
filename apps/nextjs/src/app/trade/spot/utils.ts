import { SpotTransaction } from "@shotgun/types/spot"
import { TokenInfo, TopTrader } from "@shotgun/types/trending"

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
