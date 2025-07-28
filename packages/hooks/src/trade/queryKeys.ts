import { TrendingTokenTimeframe } from "@shotgun/types/trending"

export const queryKeys = {
  tokenStats: (token: string, timeframe: TrendingTokenTimeframe) => [
    "token-stats",
    token,
    timeframe,
  ],
}
