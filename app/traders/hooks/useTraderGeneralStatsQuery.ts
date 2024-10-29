import { useQuery } from "@tanstack/react-query"

import { apiBaseUrl } from "../../../hooks/useCurrenciesApi"

import { ProtocolKeys } from "../../../constants/protocols"
import { TraderGeneralStats } from "../../../types"
import { queryKeys } from "../queryKeys"

const useTraderGeneralStatsQuery = (traderAddress: string, protocol: ProtocolKeys | null) =>
  useQuery<TraderGeneralStats>({
    queryKey: queryKeys.traderGeneralStats(traderAddress, protocol),
    queryFn: async () => {
      const url = new URL(`${apiBaseUrl}/traders/${traderAddress}/stats`)

      if (protocol) {
        url.searchParams.append("protocol", protocol)
      }

      return await fetch(url.toString()).then((res) => {
        if (!res.ok) {
          throw new Error()
        }

        return res.json()
      })
    },
  })

export default useTraderGeneralStatsQuery
