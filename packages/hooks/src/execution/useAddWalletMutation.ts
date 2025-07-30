import { useMutation, useQueryClient } from "@tanstack/react-query"

import { Wallet } from "@shotgun/types/account"
import handleApiResponse, { ApiError } from "@shotgun/utils/api"
import { useAccountStore } from "@shotgun/zustand"

import { queryKeys } from "./queryKeys"

const useAddWalletMutation = (baseUrl: string) => {
  const authToken = useAccountStore((s) => s.authToken)

  const queryClient = useQueryClient()

  //TODO: optimistic update
  return useMutation<Wallet, ApiError, { wallet_name: string }>({
    mutationFn: async ({ wallet_name }) => {
      const url = new URL(`${baseUrl}/users/me/wallets/create`)

      url.searchParams.set("wallet_name", wallet_name)

      const res = await fetch(url.toString(), {
        method: "POST",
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
    },
  })
}

export default useAddWalletMutation
