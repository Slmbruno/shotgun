import { useMutation, useQueryClient } from "@tanstack/react-query"

import { apiBaseUrl } from "~/hooks/useCurrenciesApi"

import handleApiResponse from "@shotgun/utils/api"
import { useAccountStore } from "@shotgun/zustand"

import { queryKeys } from "../queryKeys"
import { FavoritesList } from "../types"

type InputArgs = {
  listId: string
  userAddress: string
}

const useDeleteUserFromListMutation = () => {
  const ownerAddress = useAccountStore((s) => s.wallet?.address ?? "")

  const queryClient = useQueryClient()

  const queryKey = queryKeys.userLists(ownerAddress)

  return useMutation<FavoritesList[], unknown, InputArgs, FavoritesList[]>({
    mutationFn: async ({ listId, userAddress }) => {
      const url = new URL(`${apiBaseUrl}/favorites/delete-favorite-user-from-list`)

      url.searchParams.append("list_id", listId)
      url.searchParams.append("owner_address", ownerAddress)
      url.searchParams.append("favorite_address", userAddress)

      const res = await fetch(url.toString(), {
        method: "DELETE",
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

export default useDeleteUserFromListMutation
