import { useQuery } from "@tanstack/react-query"

import { apiBaseUrl } from "~/hooks/useCurrenciesApi"

import { ProtocolKeys } from "~/constants/protocols"
import handleApiResponse from "~/utils/api"

export type TraderRank = {
  position: number
  value: number
  wallet_address: string
}

interface Response {
  pnl: TraderRank[]
  roi: TraderRank[]
  win_rate: TraderRank[]
}

export const useTraderRankQuery = (
  address: string,
  protocol: ProtocolKeys | null,
  limit: number
) => {
  return useQuery<Response>({
    queryKey: ["traderRank", address, protocol, limit],
    queryFn: async () => {
      const url = new URL(`${apiBaseUrl}/traders/${address}/rank`)

      protocol && url.searchParams.append("protocol", protocol)
      url.searchParams.append("limit", limit.toString())

      const res = await fetch(url.toString())

      return handleApiResponse(res)
    },
  })
}

export default useTraderRankQuery
