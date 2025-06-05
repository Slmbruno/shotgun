import { useMutation, useQueryClient } from "@tanstack/react-query"

import handleApiResponse, { ApiError } from "@shotgun/utils/api"
import { useAccountStore } from "@shotgun/zustand"

import { queryKeys } from "./queryKeys"

export type ImportPrivateKeyMutationsArgs = {
  wallet_name: string
  private_key: string
}

type ApiKey = {
  api_key_name: string
  public_key: string
  creation_timestamp: number
  update_timestamp: number
  expiration_seconds: number
  api_key_id: string
}

type Response = {
  suborganization_name: string
  user_name: string
  api_keys: ApiKey[]
  suborganization_id: string
  user_id: string
  wallets: string[]
}

const useImportPrivateKeyMutation = (baseUrl: string) => {
  const authToken = useAccountStore((s) => s.authToken)
  const queryClient = useQueryClient()

  const userId = useAccountStore((s) => s.profile?.execution?.user_id)
  const orgId = useAccountStore((s) => s.profile?.execution?.organization_id)

  return useMutation<Response, ApiError, ImportPrivateKeyMutationsArgs>({
    mutationFn: async ({ private_key, wallet_name }) => {
      const url = new URL(
        `${baseUrl}/execution/api/orgs/${orgId}/users/${userId}/private_key?wallet_name=${wallet_name}&private_key=${private_key}`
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
      await queryClient.invalidateQueries({
        queryKey: queryKeys.getUserWallets({ orgId: orgId ?? "", userId: userId ?? "" }),
      })
    },
  })
}

export default useImportPrivateKeyMutation
