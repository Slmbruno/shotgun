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

const useAddUserToFavoritesListMutation = () => {
  const wallet = useAccountStore((s) => s.wallet)

  const queryClient = useQueryClient()

  return useMutation<Favorites[], any, InputArgs>({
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
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.favoritesList(wallet?.address || "") })
    },
  })
}

export default useAddUserToFavoritesListMutation
