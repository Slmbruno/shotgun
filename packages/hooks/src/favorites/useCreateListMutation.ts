import { useMutation, useQueryClient } from "@tanstack/react-query"

import { TraderType } from "@shotgun/types"
import { FavoritesList } from "@shotgun/types/favorites"
import handleApiResponse, { ApiError } from "@shotgun/utils/api"
import { useAccountStore } from "@shotgun/zustand"

import { queryKeys } from "./queryKeys"

export type CreateListMutationArgs = {
  name: string
  type: TraderType
}

const useCreateListMutation = (baseUrl: string, type: TraderType) => {
  const queryClient = useQueryClient()

  const authToken = useAccountStore((s) => s.authToken)

  return useMutation<FavoritesList, ApiError, CreateListMutationArgs>({
    mutationKey: ["createList"],
    mutationFn: async ({ name, type }) => {
      const url = new URL(`${baseUrl}/favorites/lists/create`)

      const res = await fetch(url.toString(), {
        method: "POST",
        headers: {
          accept: "application/json",
          "Content-Type": "application/json",
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify({
          name,
          type,
        }),
      })

      return handleApiResponse(res)
    },
    onSettled: async () => {
      return await queryClient.invalidateQueries({
        queryKey: queryKeys.allLists({ type }),
      })
    },
  })
}

export default useCreateListMutation
