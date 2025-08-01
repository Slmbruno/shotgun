import { useMutation, useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"

import handleApiResponse, { ApiError } from "@shotgun/utils/api"
import { useAccountStore } from "@shotgun/zustand"

import { queryKeys } from "./queryKeys"

const useAddWalletMutation = (baseUrl: string) => {
  const authToken = useAccountStore((s) => s.authToken)

  const queryClient = useQueryClient()

  //TODO: optimistic update
  return useMutation<Record<string, string>, ApiError, { public_key: string }>({
    mutationFn: async ({ public_key }) => {
      const url = new URL(`${baseUrl}/users/me/wallets/${public_key}`)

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
    onSettled: async () => {
      await queryClient.invalidateQueries({ queryKey: queryKeys.getUserWallets })
      toast.success("Wallet deleted successfully!")
    },
  })
}

export default useAddWalletMutation
