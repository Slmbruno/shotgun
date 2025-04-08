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

type AddToListMutationArgs = {
  type: TraderType
}

const useAddToListMutation = (baseUrl: string, args: AddToListMutationArgs) => {
  const authToken = useAccountStore((s) => s.authToken)

  const queryClient = useQueryClient()

  const queryKey = queryKeys.allLists({ type: args.type })

  return useMutation<FavoritesList[], unknown, InputArgs>({
    mutationFn: async ({ id, favorite_id }) => {
      const url = new URL(`${baseUrl}/favorites/lists/${id}/add-favorite`)

      const res = await fetch(url.toString(), {
        method: "POST",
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
    // onMutate: async ({ id }) => {
    //   // Cancel any outgoing refetches (so they don't overwrite our optimistic update)
    //   await queryClient.cancelQueries({ queryKey })

    //   // Snapshot the previous value
    //   const previous = queryClient.getQueryData<FavoritesList[]>(queryKey)

    //   if (previous) {
    //     // Optimistically update to the new value
    //     queryClient.setQueryData<FavoritesList[]>(queryKey, (old) =>
    //       old?.map((list) => {
    //         if (list._id === id) {
    //           return {
    //             ...list,
    //             // favorites: [...list.favorites, favorite_id],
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

export default useAddToListMutation
