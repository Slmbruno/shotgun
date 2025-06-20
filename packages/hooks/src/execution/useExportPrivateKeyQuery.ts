import { useMutation, useQueryClient } from "@tanstack/react-query"

import handleApiResponse, { ApiError } from "@shotgun/utils/api"
import { useAccountStore } from "@shotgun/zustand"

import { queryKeys } from "./queryKeys"

export type ExportPrivateKeyMutationsArgs = {
  public_key: string
}

const useExportPrivateKeyMutation = (baseUrl: string) => {
  const authToken = useAccountStore((s) => s.authToken)

  const queryClient = useQueryClient()

  return useMutation<string, ApiError, ExportPrivateKeyMutationsArgs>({
    mutationFn: async ({ public_key }) => {
      const url = new URL(`${baseUrl}/users/me/export-private-key`)

      url.searchParams.set("public_key", public_key)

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

export default useExportPrivateKeyMutation
