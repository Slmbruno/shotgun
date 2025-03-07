import { useMutation } from "@tanstack/react-query"

import handleApiResponse, { ApiError } from "@shotgun/utils/api"
import { useAccountStore } from "@shotgun/zustand"

const useDeleteSeenWalletMutation = (baseUrl: string) => {
  const authToken = useAccountStore((s) => s.authToken)

  //TODO: optimistic update
  return useMutation<{ success: boolean }, ApiError, { wallet: string }>({
    mutationFn: async ({ wallet }) => {
      const url = new URL(`${baseUrl}/users/me/seen-wallets`)

      const res = await fetch(url.toString(), {
        method: "DELETE",
        headers: {
          accept: "application/json",
          "Content-Type": "application/json",
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify({ wallet }),
      })

      return handleApiResponse(res)
    },
  })
}

export default useDeleteSeenWalletMutation
