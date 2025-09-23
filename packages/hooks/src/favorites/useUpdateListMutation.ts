import { useMutation, useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"

import { TraderType } from "@shotgun/types"
import { FavoritesList } from "@shotgun/types/favorites"
import handleApiResponse, { ApiError } from "@shotgun/utils/api"
import { useAccountStore } from "@shotgun/zustand"

import { queryKeys } from "./queryKeys"

export type UpdateFavoritesListMutationArgs = {
  id: string
  name: string
  type: TraderType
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
    onMutate: async ({ id, name, type }) => {
      await queryClient.cancelQueries({ queryKey: queryKeys.allLists({ type }) })

      const previousLists = queryClient.getQueryData(queryKeys.allLists({ type }))

      queryClient.setQueryData(queryKeys.allLists({ type }), (old: FavoritesList[]) =>
        old.map((list) => (list._id === id ? { ...list, name } : list))
      )

      return previousLists
    },
    onSettled: (data, error, variables) =>
      queryClient.invalidateQueries({
        queryKey: queryKeys.allLists({ type: variables.type }),
      }),
    onSuccess: () => {
      toast.success("List updated successfully")
    },
  })
}

export default useUpdateListMutation
