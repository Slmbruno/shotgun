import { ProtocolKeys } from "@shotgun/constants/protocols"

export const queryKeys = {
  getAllCurrencies: ["getAllCurrencies"],

  marketTokens: ["marketTokens"],
  recentTrades: (protocol: ProtocolKeys) => ["recentTrades", protocol],
  searchTrader: (address: string) => ["searchTrader", address],
}
