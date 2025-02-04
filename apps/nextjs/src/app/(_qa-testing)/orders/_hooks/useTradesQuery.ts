import { useQuery } from "@tanstack/react-query"

import { apiBaseUrl } from "../../../../hooks/useCurrenciesApi"

import { TradesSortType } from "~/app/(_qa-testing)/orders/_components/OrdersTable"

import { SortDir, Trade } from "@shotgun/types"
import handleApiResponse from "@shotgun/utils/api"

import { ProtocolKeys } from "../../../../constants/protocols"
import { queryKeys } from "./queryKeys"

interface ApiResponse {
  response: Trade[]
  total: number
}

const useTradesQuery = (
  tokens: string[],
  protocols: ProtocolKeys[],
  isOpen: boolean,
  sortBy: TradesSortType,
  sortDir: SortDir,
  limit: number,
  offset: number
) => {
  return useQuery<ApiResponse>({
    queryKey: queryKeys.trades(protocols, isOpen, sortBy, sortDir, limit, offset, tokens),
    queryFn: async () => {
      const url = new URL(`${apiBaseUrl}/trades`)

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
