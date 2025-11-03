import { useMutation, useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"

import { LimitOrder } from "@shotgun/types/execution"
import handleApiResponse from "@shotgun/utils/api"
import { useAccountStore } from "@shotgun/zustand"

const limitOrdersQueryKey = ["user-limit-orders"] // TODO: move to queryKeys

const useDeleteLimitOrderMutation = (baseUrl: string) => {
  const authToken = useAccountStore((s) => s.authToken)

  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (orderID: string) => {
      const url = new URL(`${baseUrl}/users/me/limit_order?order_id=${orderID}`)

      const res = await fetch(url.toString(), {
        method: "DELETE",
        headers: {
          accept: "application/json",
          "Content-Type": "application/json",
          Authorization: `Bearer ${authToken}`,
        },
      })

      return handleApiResponse(res)
    },
    onMutate: async (orderID) => {
      await queryClient.cancelQueries({ queryKey: limitOrdersQueryKey })

      const previousLimitOrders = queryClient.getQueryData<LimitOrder[]>(limitOrdersQueryKey)

      queryClient.setQueryData(limitOrdersQueryKey, (old: LimitOrder[] | undefined) =>
        old?.filter((order) => order.order_id !== orderID)
      )

      return { previousLimitOrders }
    },
    onSuccess: () => {
      toast.success("Limit order canceled")
    },
    onSettled: async () => {
      await queryClient.invalidateQueries({ queryKey: limitOrdersQueryKey })
    },
  })
}

export default useDeleteLimitOrderMutation
