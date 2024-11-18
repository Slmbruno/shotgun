import { useMutation, useQueryClient } from "@tanstack/react-query"

import { apiBaseUrl } from "~/hooks/useCurrenciesApi"

import { useAccountStore } from "~/stores"
import handleApiResponse, { ApiError } from "~/utils/api"
import { queryKeys } from "../../queryKeys"
import { FavoritesList } from "../../types"

type InputArgs = {
  listId: string
}

const useDeleteFavoritesListMutation = () => {
  const queryClient = useQueryClient()

  const wallet = useAccountStore((s) => s.wallet)

  const queryKey = queryKeys.favoritesLists(wallet?.address || "")

  return useMutation<unknown, ApiError, InputArgs, FavoritesList[]>({
    mutationFn: async ({ listId }) => {
      const url = new URL(`${apiBaseUrl}/favorites/delete_list`)

      url.searchParams.append("list_id", listId)

      const res = await fetch(url.toString(), {
        method: "DELETE",
        headers: {
          accept: "application/json",
          "Content-Type": "application/json",
        },
      })

      return handleApiResponse(res)
    },
    onMutate: async ({ listId }) => {
      // Cancel any outgoing refetches (so they don't overwrite our optimistic update)
      await queryClient.cancelQueries({ queryKey })

      // Snapshot the previous value
      const previous = queryClient.getQueryData<FavoritesList[]>(queryKey)

      // Optimistically update to the new value
      queryClient.setQueryData<FavoritesList[]>(queryKey, (old) =>
        old?.filter((list) => list.id !== listId)
      )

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

export default useDeleteFavoritesListMutation
