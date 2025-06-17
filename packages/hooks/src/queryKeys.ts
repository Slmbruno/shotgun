import { ProtocolKeys } from "@shotgun/types/protocols"

export const queryKeys = {
  getAllCurrencies: ["getAllCurrencies"],
  marketTokens: ["marketTokens"],
  recentTrades: (protocol: ProtocolKeys) => ["recentTrades", protocol],
  searchTrader: (address: string) => ["searchTrader", address],
  search: (query: string) => ["search", query],
}
