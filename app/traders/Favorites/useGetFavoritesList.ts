import { useQuery } from "@tanstack/react-query"

import { apiBaseUrl } from "../../../hooks/useCurrenciesApi"
import { useSettingsStore } from "../../../stores"
import handleApiResponse from "../../../utils/api"
import { queryKeys } from "../../overview/queryKeys"
import { Favorites } from "./types"

const useGetFavoritesList = () => {
  const wallet = useSettingsStore((s) => s.wallet)

  return useQuery<Favorites[]>({
    queryKey: queryKeys.favoritesList(wallet?.address || ""),
    queryFn: async () => {
      const url = new URL(`${apiBaseUrl}/favorites/get_favorites_lists_by_wallet_address`)

      url.searchParams.append("wallet_address", wallet?.address || "")

      const res = await fetch(url.toString())

      return handleApiResponse(res)
    },
    enabled: Boolean(wallet),
  })
}

export default useGetFavoritesList
