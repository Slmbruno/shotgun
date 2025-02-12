import { useMutation, useQueryClient } from "@tanstack/react-query"

import { apiBaseUrl } from "~/hooks/useCurrenciesApi"

import handleApiResponse from "@shotgun/utils/api"
import { useAccountStore } from "@shotgun/zustand"

import { queryKeys } from "../queryKeys"
import { Favorite } from "../types"

type InputArgs = {
  userAddress: string
  name?: string
}

const useCreateFavoriteUserMutation = () => {
  const ownerAddress = useAccountStore((s) => s.wallet?.address ?? "")

  const queryClient = useQueryClient()

  const queryKey = queryKeys.favoritesLists(ownerAddress)

  return useMutation<Favorite, unknown, InputArgs>({
    mutationFn: async ({ userAddress, name }) => {
      const url = new URL(`${apiBaseUrl}/favorites/create-new-favorite-user`)

      url.searchParams.append("user_address", userAddress)
      url.searchParams.append("owner_address", ownerAddress)
      name && url.searchParams.append("user_name", name)

      const res = await fetch(url.toString(), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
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
    onError: (err, data, context) => {
      queryClient.setQueryData(queryKey, context)
    },
    onSettled: async () => {
      await queryClient.invalidateQueries({ queryKey })
    },
  })
}

export default useCreateFavoriteUserMutation
