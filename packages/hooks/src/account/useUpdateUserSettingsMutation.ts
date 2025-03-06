import { useMutation, useQueryClient } from "@tanstack/react-query"

import { UserProfile } from "@shotgun/types/account"
import handleApiResponse, { ApiError } from "@shotgun/utils/api"
import { useAccountStore } from "@shotgun/zustand"

export type UpdateUserSettingsMutationArgs = {
  settings: string
}

const useUpdateUserSettingsMutation = (baseUrl: string) => {
  const authToken = useAccountStore((s) => s.authToken)

  const queryClient = useQueryClient()

  return useMutation<UserProfile, ApiError, UpdateUserSettingsMutationArgs>({
    mutationFn: async ({ settings }) => {
      const url = new URL(`${baseUrl}/users/me/update`)

      const res = await fetch(url.toString(), {
        method: "PUT",
        headers: {
          accept: "application/json",
          "Content-Type": "application/json",
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify({ settings }),
      })

      return handleApiResponse(res)
    },
    async onSuccess() {
      await queryClient.invalidateQueries({ queryKey: ["me"] })
    },
  })
}

export default useUpdateUserSettingsMutation
