import { keepPreviousData, useInfiniteQuery } from "@tanstack/react-query"

import { TradeAction } from "@shotgun/types"
import handleApiResponse from "@shotgun/utils/api"

import { queryKeys } from "./queryKeys"

export type TradeActionQueryArgs = {
  id: string
  limit: number
}

interface TradeActionsResponse {
  response: TradeAction[]
  total: number
}

//todo :review
const useTradeActionsQuery = (baseUrl: string, args: TradeActionQueryArgs) => {
  return useInfiniteQuery<TradeActionsResponse>({
    queryKey: queryKeys.tradeActions(args),
    queryFn: async ({ pageParam = 0 }) => {
      const url = new URL(`${baseUrl}/trades/${args.id}/actions`)

      url.searchParams.append("offset", ((pageParam as number) * args.limit).toString()) //todo
      url.searchParams.append("limit", args.limit.toString())

      const res = await fetch(url.toString())

      return handleApiResponse<TradeActionsResponse>(res)
    },
    initialPageParam: 0,
    getNextPageParam: (lastGroup, groups) => {
      const totalFetched = groups.reduce((acc, group) => acc + group.response.length, 0)
      return totalFetched < lastGroup.total ? groups.length : undefined
    },
    placeholderData: keepPreviousData,
  })
}

export default useTradeActionsQuery
