import { useQuery } from "@tanstack/react-query"

import { Trade } from "@shotgun/types"
import { ProtocolKeys } from "@shotgun/types/protocols"
import handleApiResponse from "@shotgun/utils/api"

import { queryKeys } from "./queryKeys"

export type TraderTradesQueryArgs = {
  address: string
  protocol: ProtocolKeys | null
}

const useTraderTradesQuery = (baseUrl: string, args: TraderTradesQueryArgs) => {
  return useQuery<Trade[]>({
    queryKey: queryKeys.traderTrades(args),
    queryFn: async () => {
      const url = new URL(`${baseUrl}/traders/${args.address}/trades`)

      args.protocol && url.searchParams.append("protocol", args.protocol)

      const res = await fetch(url.toString())

      return handleApiResponse(res)
    },
  })
}

export default useTraderTradesQuery
