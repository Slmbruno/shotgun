import { useMutation, useQueryClient } from "@tanstack/react-query"

import { Wallet } from "@shotgun/types/account"
import handleApiResponse, { ApiError } from "@shotgun/utils/api"
import { useAccountStore } from "@shotgun/zustand"

import { queryKeys } from "./queryKeys"

export type ImportPrivateKeyMutationsArgs = {
  wallet_name: string
  private_key: string
}

const useImportPrivateKeyMutation = (baseUrl: string) => {
  const authToken = useAccountStore((s) => s.authToken)

  const queryClient = useQueryClient()

  return useMutation<Wallet, ApiError, ImportPrivateKeyMutationsArgs>({
    mutationFn: async ({ private_key, wallet_name }) => {
      const url = new URL(`${baseUrl}/users/me/import-private-key`)

      url.searchParams.set("private_key", btoa(private_key))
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

export default useImportPrivateKeyMutation
