import { useMutation, useQueryClient } from "@tanstack/react-query"

import { apiBaseUrl } from "~/hooks/useCurrenciesApi"

import { useAccountStore } from "~/stores"
import handleApiResponse from "~/utils/api"
import { queryKeys } from "../../queryKeys"
import { FavoritesList } from "../../types"

type InputArgs = {
  listId: string
  walletAddress: string
}

const useAddUserToFavoritesListMutation = () => {
  const wallet = useAccountStore((s) => s.wallet)

  const queryClient = useQueryClient()

  const queryKey = queryKeys.favoritesLists(wallet?.address || "")

  return useMutation<FavoritesList[], any, InputArgs>({
    mutationFn: async ({ listId, walletAddress }) => {
      const url = new URL(`${apiBaseUrl}/favorites/new_favorite_user`)

      url.searchParams.append("list_id", listId)
      url.searchParams.append("wallet_address", walletAddress)

      const res = await fetch(url.toString(), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
      })

      return handleApiResponse(res)
    },
    onMutate: async ({ listId, walletAddress }) => {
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
                list_users: [...list.list_users, walletAddress],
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
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey })
    },
  })
}

export default useAddUserToFavoritesListMutation
