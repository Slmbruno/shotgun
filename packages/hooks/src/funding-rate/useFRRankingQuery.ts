import { useQuery } from "@tanstack/react-query"

import { ExchangeType } from "@shotgun/types"
import { PerpsProtocolKeys } from "@shotgun/types/protocols"
import handleApiResponse from "@shotgun/utils/api"

import { queryKeys } from "./queryKeys"

export type FRRankingArgs = {
  denom: string | null
  limit: number
  ranking: "HIGHEST" | "LOWEST"
  exchange: ExchangeType
  protocols: PerpsProtocolKeys[]
}

export type FRRanking = Record<PerpsProtocolKeys, number | null>

const useFRRankingQuery = (baseUrl: string, args: FRRankingArgs) => {
  return useQuery<FRRanking>({
    queryKey: queryKeys.fundingRateRanking(args),
    queryFn: async () => {
      const url = new URL(`${baseUrl}/funding-rate/ranking`)

      url.searchParams.append("token", args.denom ?? "")
      url.searchParams.append("limit", args.limit.toString())
      url.searchParams.append("ranking", args.ranking)
      url.searchParams.append("exchange", args.exchange)
      args.protocols.forEach((protocol) => url.searchParams.append("protocols", protocol))
      url.searchParams.append("protocol", PerpsProtocolKeys.GMX_V2)
      const res = await fetch(url.toString())

      return handleApiResponse(res)
    },
    enabled: Boolean(args.denom),
  })
}

export default useFRRankingQuery
