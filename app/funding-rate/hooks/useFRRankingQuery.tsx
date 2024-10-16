import { useQuery } from "@tanstack/react-query"

import { ProtocolKeys } from "../../../constants/protocols"
import { apiBaseUrl } from "../../../hooks/useCurrenciesApi"
import { ExchangeType } from "../../../types"
import handleApiResponse from "../../../utils/api"
import { queryKeys } from "../../overview/queryKeys"

export type FRRankingArgs = {
  denom: string | null
  limit: number
  ranking: "HIGHEST" | "LOWEST"
  exchange: ExchangeType
  protocols: ProtocolKeys[]
}

export type FRRanking = {
  [key in ProtocolKeys]: number | null
}

const useFRRankingQuery = (args: FRRankingArgs) => {
  return useQuery<FRRanking>({
    queryKey: queryKeys.fundingRateRanking(args),
    queryFn: async () => {
      const url = new URL(`${apiBaseUrl}/funding-rate/ranking`)

      url.searchParams.append("token", args.denom || "")
      url.searchParams.append("limit", args.limit.toString())
      url.searchParams.append("ranking", args.ranking)
      url.searchParams.append("exchange", args.exchange)
      args.protocols.forEach((protocol) => url.searchParams.append("protocols", protocol))

      const res = await fetch(url.toString())

      return handleApiResponse(res)
    },
    enabled: Boolean(args.denom),
  })
}

export default useFRRankingQuery
