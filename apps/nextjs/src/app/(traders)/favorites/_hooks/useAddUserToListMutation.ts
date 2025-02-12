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

const useAddUserToListMutation = () => {
  const wallet = useAccountStore((s) => s.wallet)

  const queryClient = useQueryClient()

  const queryKey = queryKeys.userLists(wallet?.address ?? "")

  return useMutation<FavoritesList[], unknown, InputArgs>({
    mutationFn: async ({ listId, userAddress }) => {
      const url = new URL(`${apiBaseUrl}/favorites/add-favorite-user-to-list`)

      url.searchParams.append("list_id", listId)
      url.searchParams.append("user_address", userAddress)

      const res = await fetch(url.toString(), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
      })

      return handleApiResponse(res)
    },
    onMutate: async ({ listId, userAddress }) => {
      // Cancel any outgoing refetches (so they don't overwrite our optimistic update)
      await queryClient.cancelQueries({ queryKey })

      // Snapshot the previous value
      const previous = queryClient.getQueryData<FavoritesList[]>(queryKey)

      if (previous) {
        // Optimistically update to the new value
        queryClient.setQueryData<FavoritesList[]>(queryKey, (old) =>
          old?.map((list) => {
            if (list.id === listId) {
              return {
                ...list,
                list_users: [...list.favorite_users_list, userAddress],
              }
            }

            return list
          })
        )
      }

      // Return a context object with the snapshotted value
      return previous
    },
    // If the mutation fails, use the context returned from onMutate to roll back
    onError: (err, data, context) => {
      queryClient.setQueryData(queryKey, context)
    },
    onSettled: async () => {
      await queryClient.invalidateQueries({ queryKey })
    },
  })
}

export default useAddUserToListMutation
