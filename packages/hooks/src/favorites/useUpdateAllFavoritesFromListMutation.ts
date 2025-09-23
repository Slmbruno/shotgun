import { useMutation, useQueryClient } from "@tanstack/react-query"

import { TraderType } from "@shotgun/types"
import { Favorite, FavoriteExtraData } from "@shotgun/types/favorites"
import handleApiResponse, { ApiError } from "@shotgun/utils/api"
import { useAccountStore } from "@shotgun/zustand"

import { queryKeys } from "./queryKeys"

export type UpdateFavoritesMutationArgs = {
  listId: string
  extra: Partial<FavoriteExtraData>
}

const useUpdateAllFavoritesFromListMutation = (baseUrl: string, { type }: { type: TraderType }) => {
  const queryClient = useQueryClient()

  const authToken = useAccountStore((s) => s.authToken)

  return useMutation<Favorite, ApiError, UpdateFavoritesMutationArgs>({
    mutationFn: async ({ listId, extra }) => {
      const url = new URL(`${baseUrl}/favorites/lists/${listId}/update/favorites`)

      const bodyContent: Record<string, unknown> = {}

      bodyContent.extra = JSON.stringify(extra)

      const res = await fetch(url.toString(), {
        method: "PUT",
        headers: {
          accept: "application/json",
          "Content-Type": "application/json",
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify(bodyContent),
      })

      return handleApiResponse(res)
    },
    onSettled: async () => {
      return await Promise.all([
        queryClient.invalidateQueries({
          queryKey: queryKeys.allFavorites({ type }),
        }),
      ])
    },
  })
}

export default useUpdateAllFavoritesFromListMutation
