import { useMutation, useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"

import { TraderType } from "@shotgun/types"
import { Favorite } from "@shotgun/types/favorites"
import handleApiResponse, { ApiError } from "@shotgun/utils/api"
import { useAccountStore } from "@shotgun/zustand"

import { queryKeys } from "./queryKeys"

type InputArgs = {
  id: string
}

const useDeleteFavoriteMutation = (baseUrl: string, { type }: { type: TraderType }) => {
  const authToken = useAccountStore((s) => s.authToken)

  const queryClient = useQueryClient()
  const queryKey = queryKeys.allFavorites({ type })

  return useMutation<unknown, ApiError, InputArgs>({
    mutationFn: async ({ id }) => {
      const url = new URL(`${baseUrl}/favorites/${id}/delete`)

      const res = await fetch(url.toString(), {
        method: "DELETE",
        headers: {
          accept: "application/json",
          "Content-Type": "application/json",
          Authorization: `Bearer ${authToken}`,
        },
      })

      return handleApiResponse(res)
    },
    onMutate: async ({ id }) => {
      await queryClient.cancelQueries({ queryKey })

      const previousFavorites = queryClient.getQueryData(queryKey)

      queryClient.setQueryData(queryKey, (old: Favorite[] | undefined) =>
        old?.filter((favorite) => favorite._id !== id)
      )

      return previousFavorites
    },
    onError: (err, _, onMutateResult) => {
      toast.error("Failed to delete favorite")
      queryClient.setQueryData(queryKey, onMutateResult)
    },
    onSettled: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey }),
        queryClient.invalidateQueries({ queryKey: queryKeys.allLists({ type }) }),
      ])
    },
    onSuccess: () => {
      toast.success("Favorite successfully deleted")
    },
  })
}

export default useDeleteFavoriteMutation
