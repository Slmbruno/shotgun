import { useQuery, UseQueryOptions } from "@tanstack/react-query"

import { SortDir, Trade } from "@shotgun/types"
import { ProtocolKeys } from "@shotgun/types/protocols"
import handleApiResponse from "@shotgun/utils/api"

import { queryKeys } from "./queryKeys"

export type TraderTradesQueryArgs = {
  address: string
  protocol: ProtocolKeys | null
  isOpen: boolean
  offset: number
  sortDir: SortDir
  limit: number
}

const useTraderTradesQuery = (
  baseUrl: string,
  args: TraderTradesQueryArgs,
  queryOptions?: Partial<UseQueryOptions<{ response: Trade[]; total: number }>>
) => {
  return useQuery<{ response: Trade[]; total: number }>({
    queryKey: queryKeys.traderTrades(args),
    queryFn: async () => {
      const url = new URL(`${baseUrl}/traders/${args.address}/trades`)

      url.searchParams.append("sort_direction", args.sortDir.toString())
      url.searchParams.append("offset", args.offset.toString())
      url.searchParams.append("limit", args.limit.toString())
      url.searchParams.append("is_open", args.isOpen.toString())

      args.protocol && url.searchParams.append("protocol", args.protocol)

      const res = await fetch(url.toString())

      return handleApiResponse(res)
    },
    ...queryOptions,
  })
}

export default useTraderTradesQuery
