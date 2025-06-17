import { useQuery } from "@tanstack/react-query"

import { SortDir, Trade } from "@shotgun/types"
import { PerpsProtocolKeys } from "@shotgun/types/protocols"
import handleApiResponse from "@shotgun/utils/api"

import { queryKeys } from "./queryKeys"

export type TradesQueryArgs = {
  tokens: string[]
  protocols: PerpsProtocolKeys[]
  isOpen: boolean
  sortBy: "open_block_time" | "size"
  sortDir: SortDir
  limit: number
  offset: number
}

const useTradesQuery = (baseUrl: string, args: TradesQueryArgs) => {
  const { isOpen, sortBy, sortDir, offset, limit, protocols, tokens } = args

  return useQuery<{ response: Trade[]; total: number }>({
    queryKey: queryKeys.trades(args),
    queryFn: async () => {
      const url = new URL(`${baseUrl}/trades`)

      url.searchParams.append("is_open", isOpen.toString())
      url.searchParams.append("sort_by", sortBy)
      url.searchParams.append("sort_direction", sortDir)
      url.searchParams.append("offset", offset.toString())
      url.searchParams.append("limit", limit.toString())
      tokens.forEach((protocol) => url.searchParams.append("tokens", protocol))
      protocols.forEach((protocol) => url.searchParams.append("protocols", protocol))

      const res = await fetch(url.toString())

      return handleApiResponse(res)
    },
  })
}

export default useTradesQuery
