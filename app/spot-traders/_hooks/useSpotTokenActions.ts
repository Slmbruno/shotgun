import { useQuery } from "@tanstack/react-query"

import { apiBaseUrl } from "~/hooks/useCurrenciesApi"

import handleApiResponse from "~/utils/api"
import { queryKeys } from "../queryKeys"
import { TokenAction } from "../types"

const useSpotTokenActions = (traderAddress: string) => {
  return useQuery<TokenAction[]>({
    queryKey: queryKeys.spotTokenActions(traderAddress),
    queryFn: async () => {
      const url = new URL(`${apiBaseUrl}/spot/${traderAddress}/token_actions`)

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

export default useSpotTokenActions
