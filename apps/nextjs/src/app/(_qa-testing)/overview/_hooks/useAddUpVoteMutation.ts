import { useMutation, useQueryClient } from "@tanstack/react-query"

import handleApiResponse, { ApiError } from "@shotgun/utils/api"
import { useAccountStore } from "@shotgun/zustand"

import { perpsApiBaseUrl } from "~/constants"
import { queryKeys } from "../queryKeys"

type InputArgs = {
  commentId: string
}

// TODO => optimistic update
const useAddUpVoteMutation = () => {
  const queryClient = useQueryClient()

  const activeWallet = useAccountStore((s) => s.activeWallet)

  return useMutation<unknown, ApiError, InputArgs>({
    mutationFn: async ({ commentId }) => {
      const url = new URL(`${perpsApiBaseUrl}/user_account/add-upvote`)

      url.searchParams.append("wallet_address", activeWallet?.address ?? "")
      url.searchParams.append("comment_id", commentId)

      const res = await fetch(url.toString(), {
        method: "POST",
        headers: {
          accept: "application/json",
          "Content-Type": "application/json",
        },
      })

      return handleApiResponse(res)
    },
    onSettled: async () => {
      await queryClient.invalidateQueries({ queryKey: queryKeys.recentComments })
    },
  })
}

export default useAddUpVoteMutation
