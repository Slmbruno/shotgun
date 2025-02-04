import { useQuery } from "@tanstack/react-query"

import { apiBaseUrl } from "../../../../hooks/useCurrenciesApi"

import { Trade } from "@shotgun/types"
import handleApiResponse from "@shotgun/utils/api"

import { queryKeys } from "./queryKeys"

const useTradeQuery = (id: string) => {
  return useQuery<Trade>({
    queryKey: queryKeys.trade(id),
    queryFn: async () => {
      const url = new URL(`${apiBaseUrl}/trades/${id}`)

      const res = await fetch(url.toString())

      return handleApiResponse(res)
    },
  })
}

export default useTradeQuery
