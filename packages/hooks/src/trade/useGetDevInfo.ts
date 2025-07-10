import { useQuery } from "@tanstack/react-query"

import { DevTokenInfo } from "@shotgun/types/trending"
import handleApiResponse from "@shotgun/utils/api"

import { queryKeys } from "./queryKeys"

type DevInfo = {
  total: number
  migrated: number
  tokens: DevTokenInfo[]
}

export type UseTokenInfoQueryArgs = {
  token: string
}

const useGetDevInfo = (baseUrl: string, args: UseTokenInfoQueryArgs) => {
  return useQuery<DevInfo>({
    queryKey: queryKeys.devInfo(args),
    queryFn: async () => {
      const url = new URL(`${baseUrl}/tokens/${args.token}/dev-info`)

      const res = await fetch(url.toString())

      return handleApiResponse(res)
    },
    enabled: !!args.token,
    // Enable real-time updates via WebSocket
    refetchInterval: false, // Disable polling since WebSocket handles updates
    staleTime: 0, // Always consider data stale to allow WebSocket updates
  })
}

export default useGetDevInfo
