import { useQuery } from "@tanstack/react-query"

import { TraderGeneralStats } from "@shotgun/types"
import { ProtocolKeys } from "@shotgun/types/protocols"
import handleApiResponse from "@shotgun/utils/api"

import { queryKeys } from "./queryKeys"

export type TraderGeneralStatsQueryArgs = {
  address: string
  protocol?: ProtocolKeys | null
}

const useTraderGeneralStatsQuery = (baseUrl: string, args: TraderGeneralStatsQueryArgs) =>
  useQuery<TraderGeneralStats>({
    queryKey: queryKeys.traderGeneralStats(args),
    queryFn: async () => {
      const url = new URL(`${baseUrl}/traders/${args.address}/stats`)

      args.protocol && url.searchParams.append("protocol", args.protocol)

      const res = await fetch(url.toString())

      return handleApiResponse(res)
    },
  })

export default useTraderGeneralStatsQuery
