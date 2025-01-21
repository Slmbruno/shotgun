import { useQuery } from "@tanstack/react-query"

import { apiBaseUrl } from "../../../hooks/useCurrenciesApi"

import { Trade } from "../../../types"
import { queryKeys } from "../queryKeys"

const useTradeQuery = (id: string) => {
  return useQuery<Trade>({
    queryKey: queryKeys.trade(id),
    queryFn: async () =>
      await fetch(`${apiBaseUrl}/trades/${id}`).then((res) => {
        if (!res.ok) {
          throw new Error("Network response was not ok")
        }

        return res.json()
      }),
  })
}

export default useTradeQuery
