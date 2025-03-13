import { useQuery } from "@tanstack/react-query"

import { ActivityFeed } from "@shotgun/types"
import { ProtocolKeys } from "@shotgun/types/protocols"
import handleApiResponse from "@shotgun/utils/api"

import { perpsApiBaseUrl } from "~/constants"
import { queryKeys } from "../queryKeys"

const useGlobalActivityFeedQuery = (
  limit: number,
  protocol: ProtocolKeys | null,
  isOpen?: boolean
) => {
  return useQuery<ActivityFeed[]>({
    queryKey: queryKeys.globalActivityFeed(limit, protocol),
    queryFn: async () => {
      const url = new URL(`${perpsApiBaseUrl}/global-activity-feed`)

      url.searchParams.append("limit", limit.toString())
      if (protocol) url.searchParams.append("protocol", protocol)

      const res = await fetch(url.toString())

      return handleApiResponse(res)
    },
    enabled: isOpen,
  })
}

export default useGlobalActivityFeedQuery
