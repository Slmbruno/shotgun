import { PerpsProtocolKeys } from "@shotgun/types/protocols"

export const queryKeys = {
  recentComments: ["recentComments"],

  userAccount: (wallet_address?: string) => ["userAccount", wallet_address],
  globalActivityFeed: (limit: number, protocol: PerpsProtocolKeys | null) => [
    "globalActivityFeed",
    limit,
    protocol,
  ],
}
