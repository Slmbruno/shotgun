import { useQuery } from "@tanstack/react-query"

import handleApiResponse from "@shotgun/utils/api"
import { useAccountStore } from "@shotgun/zustand"

import { queryKeys } from "../execution/queryKeys"

const useBalancesQuery = (baseUrl: string, wallet: string) => {
  const authToken = useAccountStore((s) => s.authToken)

  return useQuery<{ balances: Record<string, number> }>({
    queryKey: queryKeys.getBalances(wallet),
    queryFn: async () => {
      const url = new URL(`${baseUrl}/execution/api/balances/get/${wallet}`)

      const res = await fetch(url.toString(), {
        headers: {
          accept: "application/json",
          "Content-Type": "application/json",
          Authorization: `Bearer ${authToken}`,
        },
      })

      return handleApiResponse(res)
    },
    enabled: !!authToken && !!wallet,
  })
}

export default useBalancesQuery
