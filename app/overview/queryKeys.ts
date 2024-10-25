import { ProtocolKeys } from "../../constants/protocols"

export const queryKeys = {
  recentComments: ["recentComments"],

  userAccount: (wallet_address?: string) => ["userAccount", wallet_address],
  globalActivityFeed: (limit: number, protocol: ProtocolKeys | null) => [
    "globalActivityFeed",
    limit,
    protocol,
  ],
}
