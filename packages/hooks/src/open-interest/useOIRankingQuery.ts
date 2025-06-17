import { useQuery } from "@tanstack/react-query"

import { ExchangeType } from "@shotgun/types"
import { OIRanking, Side } from "@shotgun/types/open-interest"
import { PerpsProtocolKeys } from "@shotgun/types/protocols"
import handleApiResponse from "@shotgun/utils/api"

import { queryKeys } from "./queryKeys"

export type OIRankingArgs = {
  denom: string | null
  ranking: "HIGHEST" | "LOWEST"
  side: Side
  by_24h: boolean
  exchange: ExchangeType
  protocols: PerpsProtocolKeys[]
}

const useOIRankingQuery = (baseUrl: string, args: OIRankingArgs) => {
  return useQuery<OIRanking>({
    queryKey: queryKeys.openInterestRanking(args),
    queryFn: async () => {
      const url = new URL(`${baseUrl}/open-interest/ranking`)

      url.searchParams.append("token", args.denom?.toString() ?? "")
      url.searchParams.append("ranking", args.ranking)
      url.searchParams.append("side", args.side)
      url.searchParams.append("by_24h", args.by_24h.toString())
      url.searchParams.append("exchange", args.exchange)
      url.searchParams.append("protocol", PerpsProtocolKeys.GMX_V2)

      args.protocols.forEach((protocol) => url.searchParams.append("protocols", protocol))

      const res = await fetch(url.toString())

      return handleApiResponse(res)
    },
    enabled: Boolean(args.denom),
  })
}

export default useOIRankingQuery
