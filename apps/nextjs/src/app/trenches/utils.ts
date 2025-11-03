import { BlacklistItem } from "@shotgun/types"
import { MarketCapTier } from "@shotgun/types/top-movers"
import { TrenchData } from "@shotgun/types/trenches"
import { CurveStatus } from "@shotgun/types/trending"

import { TrenchFilters } from "./useTrenchesStore"

export function isFilterValid(
  item: TrenchData,
  trenchFilters: Record<CurveStatus, TrenchFilters | null>
) {
  const filters = trenchFilters[item.curve_status]

  if (!filters) return true

  // MAIN
  if (filters.markets.length > 0) {
    if (!filters.markets.includes(item.market)) return false
  }

  const filterName = (item.name || "").toLowerCase()
  const filterSymbol = (item.symbol || "").toLowerCase()

  if (
    filters.include.length > 0 &&
    !(
      filters.include.some((filter) => filterName.includes(filter.toLowerCase())) ||
      filters.include.some((filter) => filterSymbol.includes(filter.toLowerCase()))
    )
  )
    return false
  if (
    filters.exclude.length > 0 &&
    (filters.exclude.some((filter) => filterName.includes(filter.toLowerCase())) ||
      filters.exclude.some((filter) => filterSymbol.includes(filter.toLowerCase())))
  )
    return false
  if (filters.curvePercent.min !== null && (item.curve_percent ?? 0) < filters.curvePercent.min)
    return false
  if (filters.curvePercent.max !== null && (item.curve_percent ?? 0) > filters.curvePercent.max)
    return false

  // AUDIT
  if (filters.caEndsInPump && !item.token_address.endsWith("pump")) return false

  if (filters.dexPaid === true && !item.dex_paid) return false

  const currentTimeInSeconds = Math.floor(Date.now() / 1000)
  if (filters.age.min !== null && item.created_time > currentTimeInSeconds - filters.age.min * 60)
    return false
  if (filters.age.max !== null && item.created_time < currentTimeInSeconds - filters.age.max * 60)
    return false

  if (filters.top10Percent.min !== null && item.top_10_percent < filters.top10Percent.min)
    return false
  if (filters.top10Percent.max !== null && item.top_10_percent > filters.top10Percent.max)
    return false
  if (filters.devPercent.min !== null && item.dev_percent < filters.devPercent.min) return false
  if (filters.devPercent.max !== null && item.dev_percent > filters.devPercent.max) return false
  if (filters.snipersPercent.min !== null && item.snipers_percent < filters.snipersPercent.min)
    return false
  if (filters.snipersPercent.max !== null && item.snipers_percent > filters.snipersPercent.max)
    return false
  if (filters.insidersPercent.min !== null && item.insiders_percent < filters.insidersPercent.min)
    return false
  if (filters.insidersPercent.max !== null && item.insiders_percent > filters.insidersPercent.max)
    return false
  if (filters.holders.min !== null && item.holders < filters.holders.min) return false
  if (filters.holders.max !== null && item.holders > filters.holders.max) return false
  if (filters.devMigrations.min !== null && item.dev_migrations < filters.devMigrations.min)
    return false
  if (filters.devMigrations.max !== null && item.dev_migrations > filters.devMigrations.max)
    return false

  // $ METRICS
  if (filters.liquidityUsd.min !== null && item.liquidity < filters.liquidityUsd.min) return false
  if (filters.liquidityUsd.max !== null && item.liquidity > filters.liquidityUsd.max) return false
  if (filters.volumeUsd.min !== null && item.volume < filters.volumeUsd.min) return false
  if (filters.volumeUsd.max !== null && item.volume > filters.volumeUsd.max) return false
  if (filters.marketCapUsd.min !== null && item.market_cap < filters.marketCapUsd.min) return false
  if (filters.marketCapUsd.max !== null && item.market_cap > filters.marketCapUsd.max) return false
  if (
    filters.globalFeesSol?.min !== null &&
    filters.globalFeesSol?.min !== undefined &&
    item.global_fees.t + item.global_fees.p < filters.globalFeesSol.min
  )
    return false
  if (
    filters.globalFeesSol?.max !== null &&
    filters.globalFeesSol?.max !== undefined &&
    item.global_fees.t + item.global_fees.p > filters.globalFeesSol.max
  )
    return false
  if (filters.txns.min !== null && item.txns < filters.txns.min) return false
  if (filters.txns.max !== null && item.txns > filters.txns.max) return false
  if (filters.buys.min !== null && item.buys < filters.buys.min) return false
  if (filters.buys.max !== null && item.buys > filters.buys.max) return false
  if (filters.sells.min !== null && item.sells < filters.sells.min) return false
  if (filters.sells.max !== null && item.sells > filters.sells.max) return false

  // SOCIALS
  if (filters.discord && !item.discord) return false
  if (filters.twitter && !item.twitter) return false
  if (filters.website && !item.website) return false
  if (filters.telegram && !item.telegram) return false
  if (filters.anySocial && !(item.discord || item.twitter || item.website || item.telegram))
    return false

  return true
}

export function isTokenBlacklisted(
  token: {
    address: string
    dev_address?: string | null
    symbol?: string | null
    name?: string | null
  },
  blacklistItems: BlacklistItem[],
  showHidden: boolean
): boolean {
  if (showHidden) {
    return false
  }

  return blacklistItems.some((item) => {
    switch (item.type) {
      case "token":
        return item.value === token.address
      case "dev":
        return item.value === token.dev_address
      case "keyword":
        return (
          token.symbol?.toLowerCase().includes(item.value.toLowerCase()) ||
          token.name?.toLowerCase().includes(item.value.toLowerCase())
        )
      default:
        return false
    }
  })
}

export function getMarketCapTier(marketCap: number): MarketCapTier {
  if (marketCap < 50_000) return MarketCapTier.SMALL
  if (marketCap < 500_000) return MarketCapTier.MEDIUM
  return MarketCapTier.LARGE
}
