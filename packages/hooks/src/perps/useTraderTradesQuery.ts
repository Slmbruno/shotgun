import { useQuery } from "@tanstack/react-query"

import { Trade } from "@shotgun/types"
import { ProtocolKeys } from "@shotgun/types/protocols"
import handleApiResponse from "@shotgun/utils/api"

import { apiBaseUrl } from "../useCurrenciesApi"
import { queryKeys } from "./queryKeys"

const useTraderTradesQuery = (traderAddress: string, protocol: ProtocolKeys | null) => {
  return useQuery<Trade[]>({
    queryKey: queryKeys.traderTrades(traderAddress, protocol),
    queryFn: async () => {
      const url = new URL(`${apiBaseUrl}/traders/${traderAddress}/trades`)

      if (protocol) {
        url.searchParams.append("protocol", protocol)
      }

      const res = await fetch(url.toString())

      return handleApiResponse(res)
    },
  })
}

export default useTraderTradesQuery
