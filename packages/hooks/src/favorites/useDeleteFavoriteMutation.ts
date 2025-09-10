import { useMutation, useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"

import { TraderType } from "@shotgun/types"
import { FavoritesList } from "@shotgun/types/favorites"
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

  return useMutation<unknown, ApiError, InputArgs, FavoritesList[]>({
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
    onSettled: () => queryClient.invalidateQueries({ queryKey }),
    onSuccess: () => {
      toast.success("Favorite deleted")
    },
  })
}

export default useDeleteFavoriteMutation
