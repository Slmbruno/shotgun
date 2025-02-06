import { useQuery } from "@tanstack/react-query"

import { TradeAction } from "@shotgun/types"
import handleApiResponse from "@shotgun/utils/api"

import { apiBaseUrl } from "../constants"
import { queryKeys } from "./queryKeys"

const useTradeActionsQuery = (id: string, limit: number, offset: number) => {
  return useQuery<{ response: TradeAction[]; total: number }>({
    queryKey: queryKeys.tradeActions(id, limit, offset),
    queryFn: async () => {
      const url = new URL(`${apiBaseUrl}/trades/${id}/actions`)

      url.searchParams.append("offset", offset.toString())
      url.searchParams.append("limit", limit.toString())

      const res = await fetch(url.toString())

      return handleApiResponse(res)
    },
  })
}

export default useTradeActionsQuery
