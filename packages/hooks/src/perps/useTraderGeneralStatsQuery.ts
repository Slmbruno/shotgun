import { useQuery } from "@tanstack/react-query"

import { ProtocolKeys } from "@shotgun/constants/protocols"
import { TraderGeneralStats } from "@shotgun/types"
import handleApiResponse from "@shotgun/utils/api"

import { apiBaseUrl } from "../useCurrenciesApi"
import { queryKeys } from "./queryKeys"

const useTraderGeneralStatsQuery = (traderAddress: string, protocol: ProtocolKeys | null) =>
  useQuery<TraderGeneralStats>({
    queryKey: queryKeys.traderGeneralStats(traderAddress, protocol),
    queryFn: async () => {
      const url = new URL(`${apiBaseUrl}/traders/${traderAddress}/stats`)

      if (protocol) {
        url.searchParams.append("protocol", protocol)
      }

      const res = await fetch(url.toString())

      return handleApiResponse(res)
    },
  })

export default useTraderGeneralStatsQuery
