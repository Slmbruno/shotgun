import { useQuery } from "@tanstack/react-query"

import handleApiResponse from "@shotgun/utils/api"
import { useAccountStore } from "@shotgun/zustand"

import { queryKeys } from "../execution/queryKeys"

const useTokenPrices = (baseUrl: string, addresses: string[]) => {
  const authToken = useAccountStore((s) => s.authToken)

  return useQuery<{ prices: Record<string, number> }>({
    queryKey: queryKeys.getTokenPrices(addresses),
    queryFn: async () => {
      const url = new URL(`${baseUrl}/execution/api/prices/prices`)

      url.searchParams.append("addresses", addresses.join(","))

      const res = await fetch(url.toString(), {
        headers: {
          accept: "application/json",
          "Content-Type": "application/json",
          Authorization: `Bearer ${authToken}`,
        },
      })

      return handleApiResponse(res)
    },
    enabled: !!authToken && addresses.length > 0,
  })
}

export default useTokenPrices
