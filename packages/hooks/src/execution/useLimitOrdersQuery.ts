import { useQuery } from "@tanstack/react-query"

import { LimitOrder, OrderStatus } from "@shotgun/types/execution"
import handleApiResponse from "@shotgun/utils/api"
import { useAccountStore } from "@shotgun/zustand"

const useLimitOrdersQuery = (baseUrl: string) => {
  const authToken = useAccountStore((s) => s.authToken)

  return useQuery({
    queryKey: ["user-limit-orders", authToken],
    queryFn: async (): Promise<LimitOrder[]> => {
      if (!authToken) return []
      const url = new URL(`${baseUrl}/users/me/limit_order`)
      const res = await fetch(url, {
        method: "GET",
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
          Authorization: `Bearer ${authToken}`,
        },
      })
      return (await handleApiResponse<LimitOrder[]>(res)).filter(
        (order) => order.order_status === OrderStatus.PENDING
      )
    },
    enabled: true,
    refetchOnWindowFocus: true,
    refetchOnReconnect: true,
    refetchOnMount: true,
    refetchInterval: false,
    staleTime: Infinity,
  })
}

export default useLimitOrdersQuery
