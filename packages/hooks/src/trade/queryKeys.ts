import { UseTokenInfoQueryArgs } from "./useGetTokenInfo"

export const queryKeys = {
  tokenTrades: (token: string) => ["token-trades", token],
  tokenInfo: (args: UseTokenInfoQueryArgs) => ["token-info", args],
  topHolders: (token: string) => ["top-holders", token],
  topTraders: (token: string) => ["top-traders", token],
  devTokens: (token: string) => ["dev-tokens", token],
}
