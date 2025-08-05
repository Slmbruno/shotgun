import { ReferralTier } from "@shotgun/types/affiliates"
import { PerpsProtocolKeys } from "@shotgun/types/protocols"

export const queryKeys = {
  getAllCurrencies: ["getAllCurrencies"],
  marketTokens: ["marketTokens"],
  recentTrades: (protocol: PerpsProtocolKeys) => ["recentTrades", protocol],
  searchTrader: (address: string) => ["searchTrader", address],
  search: (query: string) => ["search", query],
  cashbackBreakdown: ["cashback-breakdown"],
  cashbackFees: (tier: ReferralTier) => ["cashbackFees", tier],
  transactionVolume: (tier: ReferralTier) => ["transactionVolume", tier],
}
