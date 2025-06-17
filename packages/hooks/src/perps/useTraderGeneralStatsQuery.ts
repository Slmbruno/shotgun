import { useQuery } from "@tanstack/react-query"

import { TraderGeneralStats } from "@shotgun/types"
import { PerpsProtocolKeys } from "@shotgun/types/protocols"
import handleApiResponse from "@shotgun/utils/api"

import { queryKeys } from "./queryKeys"

export type TraderGeneralStatsQueryArgs = {
  address: string
  protocol: PerpsProtocolKeys
}

const useTraderGeneralStatsQuery = (baseUrl: string, args: TraderGeneralStatsQueryArgs) =>
  useQuery<TraderGeneralStats>({
    queryKey: queryKeys.traderGeneralStats(args),
    queryFn: async () => {
      const url = new URL(`${baseUrl}/traders/${args.address}/stats`)

      url.searchParams.append("protocol", args.protocol)

      const res = await fetch(url.toString())

      return handleApiResponse(res)
    },
  })

export default useTraderGeneralStatsQuery
