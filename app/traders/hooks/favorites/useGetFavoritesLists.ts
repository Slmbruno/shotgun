import { useQuery } from "@tanstack/react-query"

import { apiBaseUrl } from "~/hooks/useCurrenciesApi"

import { useAccountStore } from "~/stores"
import handleApiResponse from "~/utils/api"
import { queryKeys } from "../../queryKeys"
import { FavoritesList } from "../../types"

const useGetFavoritesLists = () => {
  const wallet = useAccountStore((s) => s.wallet)

  return useQuery<FavoritesList[]>({
    queryKey: queryKeys.favoritesLists(wallet?.address || ""),
    queryFn: async () => {
      const url = new URL(`${apiBaseUrl}/favorites/get_favorites_lists_by_wallet_address`)

      url.searchParams.append("wallet_address", wallet?.address || "")

      const res = await fetch(url.toString())

      return handleApiResponse(res)
    },
    enabled: Boolean(wallet),
  })
}

export default useGetFavoritesLists
