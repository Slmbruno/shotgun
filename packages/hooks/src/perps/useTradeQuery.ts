import { useQuery } from "@tanstack/react-query"

import { Trade } from "@shotgun/types"
import handleApiResponse from "@shotgun/utils/api"

import { queryKeys } from "./queryKeys"

export type TradeQueryArgs = {
  id: string
}

const useTradeQuery = (baseUrl: string, args: TradeQueryArgs) => {
  return useQuery<Trade>({
    queryKey: queryKeys.trade(args),
    queryFn: async () => {
      const url = new URL(`${baseUrl}/trades/${args.id}`)

      const res = await fetch(url.toString())

      return handleApiResponse(res)
    },
  })
}

export default useTradeQuery
