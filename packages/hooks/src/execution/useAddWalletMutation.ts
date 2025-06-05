import { useMutation, useQueryClient } from "@tanstack/react-query"

import handleApiResponse, { ApiError } from "@shotgun/utils/api"
import { useAccountStore } from "@shotgun/zustand"

import { queryKeys } from "./queryKeys"

const useAddWalletMutation = (baseUrl: string) => {
  const authToken = useAccountStore((s) => s.authToken)
  const queryClient = useQueryClient()

  const orgId = useAccountStore((s) => s.profile?.execution?.organization_id) ?? ""
  const userId = useAccountStore((s) => s.profile?.execution?.user_id) ?? ""

  //TODO: optimistic update
  return useMutation<
    { _id: string; user_id: string; wallet: string },
    ApiError,
    { wallet_name: string }
  >({
    mutationFn: async ({ wallet_name }) => {
      const url = new URL(
        `${baseUrl}/execution/api/orgs/${orgId}/users/${userId}/wallets?wallet_name=${wallet_name}`
      )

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
      await queryClient.invalidateQueries({ queryKey: queryKeys.getUserWallets({ orgId, userId }) })
    },
  })
}

export default useAddWalletMutation
