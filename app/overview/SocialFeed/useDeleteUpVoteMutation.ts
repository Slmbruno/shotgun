import { useMutation, useQueryClient } from "@tanstack/react-query"

import { apiBaseUrl } from "../../../hooks/useCurrenciesApi"
import { useSettingsStore } from "../../../stores"
import handleApiResponse, { ApiError } from "../../../utils/api"
import { queryKeys } from "../../overview/queryKeys"

type InputArgs = {
  commentId: string
}

// TODO => optimistic update
const useDeleteUpVoteMutation = () => {
  const queryClient = useQueryClient()

  const wallet = useSettingsStore((s) => s.wallet)

  return useMutation<unknown, ApiError, InputArgs>({
    mutationFn: async ({ commentId }) => {
      const url = new URL(`${apiBaseUrl}/user_account/remove-upvote`)

      url.searchParams.append("wallet_address", wallet?.address || "")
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
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.recentComments })
    },
  })
}

export default useDeleteUpVoteMutation
