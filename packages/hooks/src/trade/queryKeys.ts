export const queryKeys = {
  tokenTrades: (token: string) => ["token-trades", token],
  tokenInfo: (token: string) => ["token-info", token],
  topHolders: (token: string) => ["top-holders", token],
  topTraders: (token: string) => ["top-traders", token],
  devTokens: (token: string) => ["dev-tokens", token],
}
