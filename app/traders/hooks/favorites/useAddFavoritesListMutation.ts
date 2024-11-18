import { useMutation, useQueryClient } from "@tanstack/react-query"

import { apiBaseUrl } from "~/hooks/useCurrenciesApi"

import { useAccountStore } from "~/stores"
import handleApiResponse, { ApiError } from "~/utils/api"
import { queryKeys } from "../../queryKeys"

export type AddFavoritesMutationInputArgs = {
  name: string
  favWalletAddress?: string
}

const useAddFavoritesListMutation = () => {
  const queryClient = useQueryClient()

  const wallet = useAccountStore((s) => s.wallet)

  return useMutation<unknown, ApiError, AddFavoritesMutationInputArgs>({
    mutationKey: ["addFavoritesListMutation"],
    mutationFn: async ({ name, favWalletAddress }) => {
      const url = new URL(`${apiBaseUrl}/favorites/new_list`)

      url.searchParams.append("wallet_address", wallet?.address || "")
      url.searchParams.append("name", name)

      if (favWalletAddress) url.searchParams.append("fav_wallet_address", favWalletAddress)

      const res = await fetch(url.toString(), {
        method: "POST",
        headers: {
          accept: "application/json",
          "Content-Type": "application/json",
        },
      })

      return handleApiResponse(res)
    },
    onSettled: async () => {
      return await queryClient.invalidateQueries({
        queryKey: queryKeys.favoritesLists(wallet?.address || ""),
      })
    },
  })
}

export default useAddFavoritesListMutation
