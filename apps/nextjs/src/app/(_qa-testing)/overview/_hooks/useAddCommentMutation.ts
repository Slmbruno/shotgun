import { useMutation, useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"

import handleApiResponse, { ApiError } from "@shotgun/utils/api"
import { useAccountStore } from "@shotgun/zustand"

import { perpsApiBaseUrl } from "~/constants"
import { queryKeys } from "../queryKeys"

type InputArgs = {
  comment: string
  parentComment?: string
}

// TODO => optimistic update
const useAddCommentMutation = () => {
  const queryClient = useQueryClient()

  const activeWallet = useAccountStore((s) => s.activeWallet)

  return useMutation<unknown, ApiError, InputArgs>({
    mutationFn: async ({ comment, parentComment }) => {
      const url = new URL(`${perpsApiBaseUrl}/user_account/new_comment`)

      url.searchParams.append("wallet_address", activeWallet?.address ?? "")
      url.searchParams.append("comment", comment)
      if (parentComment) url.searchParams.append("parent_comment", parentComment)

      const res = await fetch(url.toString(), {
        method: "POST",
        headers: {
          accept: "application/json",
          "Content-Type": "application/json",
        },
      })

      return handleApiResponse(res)
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: queryKeys.recentComments })
      toast("Comment created successfully")
    },
  })
}

export default useAddCommentMutation
