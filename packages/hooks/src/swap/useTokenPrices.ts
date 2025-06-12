import { useQuery } from "@tanstack/react-query"

import handleApiResponse from "@shotgun/utils/api"
import { useAccountStore } from "@shotgun/zustand"

import { queryKeys } from "../execution/queryKeys"

const BATCH_SIZE = 20

const useTokenPrices = (baseUrl: string, addresses: string[]) => {
  const authToken = useAccountStore((s) => s.authToken)

  return useQuery<{ prices: Record<string, number> }>({
    queryKey: queryKeys.getTokenPrices(addresses),
    queryFn: async () => {
      const batches = Array.from({ length: Math.ceil(addresses.length / BATCH_SIZE) }, (_, i) =>
        addresses.slice(i * BATCH_SIZE, (i + 1) * BATCH_SIZE)
      )

      const prices: Record<string, number> = {}

      for (const batch of batches) {
        const url = new URL(`${baseUrl}/price/multi`)
        const res = await fetch(url.toString(), {
          method: "POST",
          body: JSON.stringify(batch),
          headers: {
            accept: "application/json",
            "Content-Type": "application/json",
            Authorization: `Bearer ${authToken}`,
          },
        })
        const result = await handleApiResponse<{ prices: Record<string, number> }>(res)
        Object.assign(prices, result.prices)
      }

      return { prices }
    },
    enabled: !!authToken && addresses.length > 0,
  })
}

export default useTokenPrices
