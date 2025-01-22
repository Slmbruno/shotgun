import { useQuery } from "@tanstack/react-query"

import { apiBaseUrl } from "../../../hooks/useCurrenciesApi"

import { ActivityFeed } from "@shotgun/types"
import handleApiResponse from "@shotgun/utils/api"

import { ProtocolKeys } from "../../../constants/protocols"
import { queryKeys } from "../queryKeys"

const useGlobalActivityFeedQuery = (
  limit: number,
  protocol: ProtocolKeys | null,
  isOpen?: boolean
) => {
  return useQuery<ActivityFeed[]>({
    queryKey: queryKeys.globalActivityFeed(limit, protocol),
    queryFn: async () => {
      const url = new URL(`${apiBaseUrl}/global-activity-feed`)

      url.searchParams.append("limit", limit.toString())
      if (protocol) url.searchParams.append("protocol", protocol)

      const res = await fetch(url.toString())

      return handleApiResponse(res)
    },
    enabled: isOpen,
  })
}

export default useGlobalActivityFeedQuery
