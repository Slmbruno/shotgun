import { useMutation, useQueryClient } from "@tanstack/react-query"

import { TraderType } from "@shotgun/types"
import { Favorite } from "@shotgun/types/favorites"
import handleApiResponse from "@shotgun/utils/api"
import { useAccountStore } from "@shotgun/zustand"

import { queryKeys } from "./queryKeys"

type InputArgs = {
  address: string
  name?: string
}

const useCreateFavoriteMutation = (baseUrl: string, { type }: { type: TraderType }) => {
  const authToken = useAccountStore((s) => s.authToken)

  const queryClient = useQueryClient()
  const queryKey = queryKeys.allFavorites({ type })

  return useMutation<Favorite, unknown, InputArgs>({
    mutationFn: async ({ address, name }) => {
      const url = new URL(`${baseUrl}/favorites/create`)

      const favoriteUser: Omit<Favorite, "_id"> = { wallet: address, name, type }

      const res = await fetch(url.toString(), {
        method: "POST",
        headers: {
          accept: "application/json",
          "Content-Type": "application/json",
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify(favoriteUser),
      })

      return handleApiResponse(res)
    },
    //TODO
    // onMutate: async ({ address, name, type }) => {
    //   const queryKey = queryKeys.allLists({ type })

    //   // Cancel any outgoing refetches (so they don't overwrite our optimistic update)
    //   await queryClient.cancelQueries({ queryKey })

    //   // Snapshot the previous value
    //   const previous = queryClient.getQueryData<FavoritesList[]>(queryKey)

    //   if (previous) {
    //     // Optimistically update to the new value
    //     queryClient.setQueryData<FavoritesList[]>(queryKey, (old) =>
    //       old?.map((list) => {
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

export default useCreateFavoriteMutation
