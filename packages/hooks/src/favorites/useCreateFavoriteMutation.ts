import { useMutation } from "@tanstack/react-query"

import { Favorite } from "@shotgun/types/favorites"
import handleApiResponse from "@shotgun/utils/api"
import { useAccountStore } from "@shotgun/zustand"

type InputArgs = {
  address: string
  type: "SPOT" | "PERPS"
  name?: string
}

const useCreateFavoriteMutation = (baseUrl: string) => {
  const authToken = useAccountStore((s) => s.authToken)

  //   const queryClient = useQueryClient()

  //   const queryKey = queryKeys.favoritesLists(ownerAddress)

  return useMutation<Favorite, unknown, InputArgs>({
    mutationFn: async ({ address, name, type }) => {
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
    //             list_users: [...list.list_users, userAddress],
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
    // onError: (err, data, context) => {
    //   queryClient.setQueryData(queryKey, context)
    // },
    // onSettled: async () => {
    //   await queryClient.invalidateQueries({ queryKey })
    // },
  })
}

export default useCreateFavoriteMutation
