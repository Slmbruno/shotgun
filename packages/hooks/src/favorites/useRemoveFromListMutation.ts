import { useMutation, useQueryClient } from "@tanstack/react-query"

import { TraderType } from "@shotgun/types"
import { FavoritesList } from "@shotgun/types/favorites"
import handleApiResponse from "@shotgun/utils/api"
import { useAccountStore } from "@shotgun/zustand"

import { queryKeys } from "./queryKeys"

type InputArgs = {
  id: string
  favorite_id: string
}

type RemoveFromListMutationArgs = {
  type: TraderType
}

const useRemoveFromListMutation = (baseUrl: string, args: RemoveFromListMutationArgs) => {
  const authToken = useAccountStore((s) => s.authToken)

  const queryClient = useQueryClient()

  const queryKey = queryKeys.allLists({ type: args.type })

  return useMutation<FavoritesList[], unknown, InputArgs, FavoritesList[]>({
    mutationFn: async ({ id, favorite_id }) => {
      const url = new URL(`${baseUrl}/favorites/lists/${id}/delete-favorite`)

      const res = await fetch(url.toString(), {
        method: "DELETE",
        headers: {
          accept: "application/json",
          "Content-Type": "application/json",
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify({ favorite_id }),
      })

      return handleApiResponse(res)
    },
    //TODO
    // onMutate: async ({ listId, userAddress }) => {
    //   // Cancel any outgoing refetches (so they don't overwrite our optimistic update)
    //   await queryClient.cancelQueries({ queryKey })

    //   // Snapshot the previous value
    //   const previous = queryClient.getQueryData<FavoritesList[]>(queryKey)

    //   if (previous) {
    //     // Optimistically update to the new value
    //     queryClient.setQueryData<FavoritesList[]>(queryKey, (old) =>
    //       old?.map((list) => {
    //         if (list.id === listId) {
    //           return {
    //             ...list,
    //             list_users: list.list_users.filter((user) => user !== walletAddress),
    //           }
    //         }

    //         return list
    //       })
    //     )
    //   }

    //   // Return a context object with the snapshotted value
    //   return previous
    // },
    // If the mutation fails, use the context returned from onMutate to roll back
    onError: (err, data, context) => {
      queryClient.setQueryData(queryKey, context)
    },
    onSettled: async () => {
      await queryClient.invalidateQueries({ queryKey })
    },
  })
}

export default useRemoveFromListMutation
