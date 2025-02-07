import { useQuery } from "@tanstack/react-query"

import { TradeAction } from "@shotgun/types"
import handleApiResponse from "@shotgun/utils/api"

import { queryKeys } from "./queryKeys"

export type TradeActionQueryArgs = {
  id: string
  limit: number
  offset: number
}

const useTradeActionsQuery = (baseUrl: string, args: TradeActionQueryArgs) => {
  return useQuery<{ response: TradeAction[]; total: number }>({
    queryKey: queryKeys.tradeActions(args),
    queryFn: async () => {
      const url = new URL(`${baseUrl}/trades/${args.id}/actions`)

      url.searchParams.append("offset", args.offset.toString())
      url.searchParams.append("limit", args.limit.toString())

      const res = await fetch(url.toString())

      return handleApiResponse(res)
    },
  })
}

export default useTradeActionsQuery
