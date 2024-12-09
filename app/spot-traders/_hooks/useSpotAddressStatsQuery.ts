import { useQuery } from "@tanstack/react-query"

import { apiBaseUrl } from "../../../hooks/useCurrenciesApi"

import handleApiResponse from "~/utils/api"
import { queryKeys } from "../queryKeys"
import { Spot } from "../types"

const useSpotAddressStatsQuery = (traderAddress: string) => {
  return useQuery<Spot>({
    queryKey: queryKeys.spotAddressStats(traderAddress),
    queryFn: async () => {
      const url = new URL(`${apiBaseUrl}/spot/${traderAddress}/stats`)

      const res = await fetch(`${url.toString()}`, {
        method: "POST",
        headers: {
          accept: "application/json",
          "Content-Type": "application/json",
        },
      })

      return handleApiResponse(res)
    },
  })
}

export default useSpotAddressStatsQuery
