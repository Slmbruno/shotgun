import { useMutation, useQueryClient } from "@tanstack/react-query"

import { apiBaseUrl } from "../../../hooks/useCurrenciesApi"
import { useSettingsStore } from "../../../stores"
import handleApiResponse from "../../../utils/api"
import { queryKeys } from "../../overview/queryKeys"
import { Favorites } from "./types"

type InputArgs = {
  list_id: string
  address: string
}

const useAddUserToFavoritesListMutation = () => {
  const wallet = useSettingsStore((s) => s.wallet)

  const queryClient = useQueryClient()

  return useMutation<Favorites[], any, InputArgs>({
    mutationFn: async ({ list_id, address }) => {
      const url = new URL(`${apiBaseUrl}/favorites/new_favorite_user`)

      url.searchParams.append("list_id", list_id)
      url.searchParams.append("wallet_address", address)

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
