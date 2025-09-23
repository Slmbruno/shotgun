import { useMutation, useQueryClient } from "@tanstack/react-query"

import { TraderType } from "@shotgun/types"
import { Favorite, FavoriteExtraData } from "@shotgun/types/favorites"
import handleApiResponse, { ApiError } from "@shotgun/utils/api"
import { useAccountStore } from "@shotgun/zustand"

import { queryKeys } from "./queryKeys"

export type UpdateFavoritesMutationArgs = {
  id: string
  name?: string
  extra?: FavoriteExtraData
}

const useUpdateFavoriteMutation = (baseUrl: string, { type }: { type: TraderType }) => {
  const queryClient = useQueryClient()

  const authToken = useAccountStore((s) => s.authToken)

  return useMutation<Favorite, ApiError, UpdateFavoritesMutationArgs>({
    mutationKey: ["updateFavorite"],
    mutationFn: async ({ id, name, extra }) => {
      const url = new URL(`${baseUrl}/favorites/${id}/update`)

      const bodyContent: Record<string, unknown> = {}

      if (name) bodyContent.name = name
      if (extra) bodyContent.extra = JSON.stringify(extra)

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
    onMutate: async ({ id, name, extra }) => {
      await queryClient.cancelQueries({ queryKey: queryKeys.allFavorites({ type }) })

      const previousFavorites = queryClient.getQueryData(queryKeys.allFavorites({ type }))

      queryClient.setQueryData(queryKeys.allFavorites({ type }), (old: Favorite[] | undefined) =>
        old?.map((favorite) => (favorite._id === id ? { ...favorite, name, extra } : favorite))
      )

      return previousFavorites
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

export default useUpdateFavoriteMutation
