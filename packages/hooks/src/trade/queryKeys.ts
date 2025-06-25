import { UseTokenInfoQueryArgs } from "./useGetTokenInfo"

export const queryKeys = {
  tokenTrades: () => ["token-trades"],
  tokenInfo: (args: UseTokenInfoQueryArgs) => ["token-info", args],
  topHolders: (token: string) => ["top-holders", token],
  topTraders: (token: string) => ["top-traders", token],
  devTokens: (token: string) => ["dev-tokens", token],
}
