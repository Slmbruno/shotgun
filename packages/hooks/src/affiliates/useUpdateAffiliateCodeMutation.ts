import { useMutation, useQueryClient } from "@tanstack/react-query"

import handleApiResponse, { ApiError } from "@shotgun/utils/api"
import { useAccountStore } from "@shotgun/zustand"

const useUpdateAffiliateCodeMutation = (baseUrl: string) => {
  const authToken = useAccountStore((s) => s.authToken)

  const queryClient = useQueryClient()

  return useMutation<{ success: boolean }, ApiError, { affiliate_code: string }>({
    mutationFn: async ({ affiliate_code }) => {
      const url = new URL(`${baseUrl}/affiliates/me/code`)

      const res = await fetch(url.toString(), {
        method: "PUT",
        headers: {
          accept: "application/json",
          "Content-Type": "application/json",
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify({ affiliate_code }),
      })

      return handleApiResponse(res)
    },
    onSuccess: async (data) => {
      if (data.success) {
        await queryClient.invalidateQueries({ queryKey: ["affiliate"] })
      }
    },
  })
}

export default useUpdateAffiliateCodeMutation
