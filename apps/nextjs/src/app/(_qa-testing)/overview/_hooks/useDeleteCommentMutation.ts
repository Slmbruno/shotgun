import { useMutation, useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"

import { apiBaseUrl } from "~/hooks/useCurrenciesApi"

import handleApiResponse, { ApiError } from "@shotgun/utils/api"

import { queryKeys } from "../queryKeys"

type InputArgs = {
  commentId: string
}

// TODO => optimistic update
const useDeleteCommentMutation = () => {
  const queryClient = useQueryClient()

  return useMutation<unknown, ApiError, InputArgs>({
    mutationFn: async ({ commentId }) => {
      const url = new URL(`${apiBaseUrl}/user_account/delete_comment`)

      url.searchParams.append("comment_id", commentId)

      const res = await fetch(url.toString(), {
        method: "DELETE",
        headers: {
          accept: "application/json",
          "Content-Type": "application/json",
        },
      })

      return handleApiResponse(res)
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: queryKeys.recentComments })
      toast("Comment deleted successfully")
    },
  })
}

export default useDeleteCommentMutation
