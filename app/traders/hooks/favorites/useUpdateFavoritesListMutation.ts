import { useMutation, useQueryClient } from "@tanstack/react-query"

import { apiBaseUrl } from "~/hooks/useCurrenciesApi"

import { useAccountStore } from "~/stores"
import handleApiResponse, { ApiError } from "~/utils/api"
import { queryKeys } from "../../queryKeys"

export type UpdateFavoritesListMutationInputArgs = {
  listId: string
  name: string
}

const useUpdateFavoritesListMutation = () => {
  const queryClient = useQueryClient()

  const wallet = useAccountStore((s) => s.wallet)

  return useMutation<unknown, ApiError, UpdateFavoritesListMutationInputArgs>({
    mutationKey: ["updateFavoritesListMutation"],
    mutationFn: async ({ listId, name }) => {
      const res = await fetch(
        `${apiBaseUrl}/favorites/update_list?list_id=${listId}&name=${name}`,
        {
          method: "PUT",
          headers: {
            accept: "application/json",
            "Content-Type": "application/json",
          },
        }
      )

      return handleApiResponse(res)
    },
    onSettled: async () => {
      return await queryClient.invalidateQueries({
        queryKey: queryKeys.favoritesLists(wallet?.address || ""),
      })
    },
  })
}

export default useUpdateFavoritesListMutation
