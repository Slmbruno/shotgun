import { useQuery } from "@tanstack/react-query"

import { ProtocolKeys } from "../../../constants/protocols"
import { apiBaseUrl } from "../../../hooks/useCurrenciesApi"
import { ExchangeType } from "../../../types"
import handleApiResponse from "../../../utils/api"
import { queryKeys } from "../../overview/queryKeys"
import { Side } from "../types"

export type OIRankingArgs = {
  denom: string | null
  ranking: "HIGHEST" | "LOWEST"
  side: Side
  by_24h: boolean
  exchange: ExchangeType
  protocols: ProtocolKeys[]
}

export type OIRanking = {
  [key in ProtocolKeys]: {
    value: number
    change_24h: number | null
  }
}

const useOIRankingQuery = (args: OIRankingArgs) => {
  return useQuery<OIRanking>({
    queryKey: queryKeys.openInterestRanking(args),
    queryFn: async () => {
      const url = new URL(`${apiBaseUrl}/open-interest/ranking`)

      url.searchParams.append("token", args.denom?.toString() || "")
      url.searchParams.append("ranking", args.ranking.toString())
      url.searchParams.append("side", args.side)
      url.searchParams.append("by_24h", args.by_24h.toString())
      url.searchParams.append("exchange", args.exchange.toString())
      args.protocols.forEach((protocol) => url.searchParams.append("protocols", protocol))

      const res = await fetch(url.toString())

      return handleApiResponse(res)
    },
    enabled: Boolean(args.denom),
  })
}

export default useOIRankingQuery
