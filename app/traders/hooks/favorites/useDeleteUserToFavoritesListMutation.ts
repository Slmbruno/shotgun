import { useMutation, useQueryClient } from "@tanstack/react-query"

import { apiBaseUrl } from "~/hooks/useCurrenciesApi"

import { useAccountStore } from "~/stores"
import handleApiResponse from "~/utils/api"
import { queryKeys } from "../../queryKeys"
import { Favorites } from "../../types"

type InputArgs = {
  listId: string
  walletAddress: string
}

const useDeleteUserToFavoritesListMutation = () => {
  const wallet = useAccountStore((s) => s.wallet)

  const queryClient = useQueryClient()

  return useMutation<Favorites[], any, InputArgs>({
    mutationFn: async ({ listId, walletAddress }) => {
      const url = new URL(`${apiBaseUrl}/favorites/delete_favorite_user_from_list`)

      url.searchParams.append("list_id", listId)
      url.searchParams.append("wallet_address", walletAddress)

      const res = await fetch(url.toString(), {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
      })

      return handleApiResponse(res)
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.favoritesList(wallet?.address || "") })
    },
  })
}

export default useDeleteUserToFavoritesListMutation
