import { useMutation, useQueryClient } from "@tanstack/react-query"

import { Favorite } from "@shotgun/types/favorites"
import handleApiResponse, { ApiError } from "@shotgun/utils/api"
import { useAccountStore } from "@shotgun/zustand"

export type UpdateFavoritesMutationArgs = {
  id: string
  name: string
}

const useUpdateFavoriteMutation = (baseUrl: string) => {
  const queryClient = useQueryClient()
  const authToken = useAccountStore((s) => s.authToken)

  return useMutation<Favorite, ApiError, UpdateFavoritesMutationArgs>({
    mutationKey: ["updateFavorite"],
    mutationFn: async ({ id, name }) => {
      const url = new URL(`${baseUrl}/favorites/${id}/update`)

      const res = await fetch(url.toString(), {
        method: "PUT",
        headers: {
          accept: "application/json",
          "Content-Type": "application/json",
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify({ name }),
      })

      return handleApiResponse(res)
    },
    //TODO: optimistic update
    // onSettled: async (data, error, variables) => {
    //   return await Promise.all([
    //     queryClient.invalidateQueries({
    //       queryKey: queryKeys.userLists(ownerAddress),
    //     }),
    //     queryClient.invalidateQueries({
    //       queryKey: queryKeys.favoritesLists(ownerAddress),
    //     }),
    //     queryClient.invalidateQueries({
    //       queryKey: queryKeys.favorite(variables.userAddress, ownerAddress),
    //     }),
    //   ])
    // },
    onSettled: async () => {
      await queryClient.invalidateQueries({})
    },
  })
}

export default useUpdateFavoriteMutation
