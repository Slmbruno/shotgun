import { useQuery } from "@tanstack/react-query"

import { apiBaseUrl } from "../../../../hooks/useCurrenciesApi"

import { Trade } from "@shotgun/types"
import handleApiResponse from "@shotgun/utils/api"

import { ProtocolKeys } from "../../../../constants/protocols"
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
