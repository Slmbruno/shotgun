import { useQuery } from "@tanstack/react-query"

import { apiBaseUrl } from "~/hooks/useCurrenciesApi"

import handleApiResponse from "@shotgun/utils/api"
import { useAccountStore } from "@shotgun/zustand"

import { queryKeys } from "../queryKeys"
import { Favorite } from "../types"

const useGetFavorites = () => {
  const wallet = useAccountStore((s) => s.wallet)

  return useQuery<Favorite[]>({
    queryKey: queryKeys.favoritesLists(wallet?.address ?? ""),
    queryFn: async () => {
      const url = new URL(`${apiBaseUrl}/favorites/get-favorites-by-owner-address`)

      url.searchParams.append("owner_address", wallet?.address ?? "")

      const res = await fetch(url.toString())

      return handleApiResponse(res)
    },
    enabled: Boolean(wallet),
  })
}

export default useGetFavorites
