import { useMutation } from "@tanstack/react-query"

import handleApiResponse, { ApiError } from "@shotgun/utils/api"
import { useAccountStore } from "@shotgun/zustand"

const useSaveSeenWalletMutation = (baseUrl: string) => {
  const authToken = useAccountStore((s) => s.authToken)

  //TODO: optimistic update
  return useMutation<
    { _id: string; user_id: string; wallet: string },
    ApiError,
    { wallet: string }
  >({
    mutationFn: async ({ wallet }) => {
      const url = new URL(`${baseUrl}/users/me/seen-wallets`)

      const res = await fetch(url.toString(), {
        method: "POST",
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

export default useSaveSeenWalletMutation
