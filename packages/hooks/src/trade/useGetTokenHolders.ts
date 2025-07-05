import { useQuery } from "@tanstack/react-query"

import { HoldersInfo } from "@shotgun/types/trending"
import handleApiResponse from "@shotgun/utils/api"

import { queryKeys } from "./queryKeys"

export type UseTokenInfoQueryArgs = {
  token: string
}

const useGetTokenHolders = (baseUrl: string, args: UseTokenInfoQueryArgs) => {
  return useQuery<HoldersInfo>({
    queryKey: queryKeys.tokenHolders(args),
    queryFn: async () => {
      const url = new URL(`${baseUrl}/tokens/${args.token}/holders`)

      const res = await fetch(url.toString())

      return handleApiResponse(res)
    },
    enabled: !!args.token,
    // Enable real-time updates via WebSocket
    refetchInterval: false, // Disable polling since WebSocket handles updates
    staleTime: 0, // Always consider data stale to allow WebSocket updates
  })
}

export default useGetTokenHolders
