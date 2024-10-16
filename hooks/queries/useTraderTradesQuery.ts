import { useQuery } from "@tanstack/react-query"

import { ProtocolKeys } from "../../constants/protocols"
import { queryKeys } from "../../constants/queryKeys"
import { Trade } from "../../types"
import handleApiResponse from "../../utils/api"
import { apiBaseUrl } from "./../useCurrenciesApi"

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
