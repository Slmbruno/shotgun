import { useQuery } from "@tanstack/react-query"

import { apiBaseUrl } from "~/hooks/useCurrenciesApi"

import { ActivityFeed } from "@shotgun/types"
import { ProtocolKeys } from "@shotgun/types/protocols"
import handleApiResponse from "@shotgun/utils/api"

import { queryKeys } from "../queryKeys"

const useFavoritesActivityFeedQuery = (
  walletAddress: string,
  limit: number,
  protocol: ProtocolKeys | null,
  isOpen?: boolean
) => {
  return useQuery<ActivityFeed[]>({
    queryKey: queryKeys.favoritesActivityFeed(limit, protocol),
    queryFn: async () => {
      const url = new URL(`${apiBaseUrl}/traders/${walletAddress}/activity-feed`)

      url.searchParams.append("limit", limit.toString())
      protocol && url.searchParams.append("protocol", protocol)

      const res = await fetch(url.toString())

      return handleApiResponse(res)
    },
    enabled: isOpen,
  })
}

export default useFavoritesActivityFeedQuery
