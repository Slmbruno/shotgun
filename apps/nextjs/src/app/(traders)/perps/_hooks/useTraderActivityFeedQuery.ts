import { useQuery } from "@tanstack/react-query"

import { ActivityFeed } from "@shotgun/types"
import { PerpsProtocolKeys } from "@shotgun/types/protocols"
import handleApiResponse from "@shotgun/utils/api"

import { perpsApiBaseUrl } from "~/constants"
import { queryKeys } from "./queryKeys"

const useTraderActivityFeedQuery = (
  walletAddress: string,
  limit: number,
  protocol: PerpsProtocolKeys | null,
  isOpen?: boolean
) => {
  return useQuery<ActivityFeed[]>({
    queryKey: queryKeys.traderActivityFeed(limit, protocol),
    queryFn: async () => {
      const url = new URL(`${perpsApiBaseUrl}/traders/${walletAddress}/activity-feed`)

      url.searchParams.append("limit", limit.toString())
      protocol && url.searchParams.append("protocol", protocol)

      const res = await fetch(url.toString())

      return handleApiResponse(res)
    },
    enabled: Boolean(isOpen && protocol !== PerpsProtocolKeys.HYPERLIQUID),
  })
}

export default useTraderActivityFeedQuery
