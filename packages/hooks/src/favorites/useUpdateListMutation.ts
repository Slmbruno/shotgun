import { useMutation, useQueryClient } from "@tanstack/react-query"

import { TraderType } from "@shotgun/types"
import { FavoritesList } from "@shotgun/types/favorites"
import handleApiResponse, { ApiError } from "@shotgun/utils/api"
import { useAccountStore } from "@shotgun/zustand"

import { queryKeys } from "./queryKeys"

export type UpdateFavoritesListMutationArgs = {
  id: string
  name: string
}

const useUpdateListMutation = (baseUrl: string) => {
  const queryClient = useQueryClient()

  const authToken = useAccountStore((s) => s.authToken)

  return useMutation<FavoritesList, ApiError, UpdateFavoritesListMutationArgs>({
    mutationKey: ["updateListMutation"],
    mutationFn: async ({ name, id }) => {
      const url = new URL(`${baseUrl}/favorites/lists/${id}/update`)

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
    onSettled: async () => {
      return await queryClient.invalidateQueries({
        queryKey: queryKeys.allLists({ type: TraderType.PERPS }),
      })
    },
  })
}

export default useUpdateListMutation
