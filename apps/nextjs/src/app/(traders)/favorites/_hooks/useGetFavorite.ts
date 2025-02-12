import { useQuery } from "@tanstack/react-query"

import { apiBaseUrl } from "~/hooks/useCurrenciesApi"

import handleApiResponse from "@shotgun/utils/api"
import { useAccountStore } from "@shotgun/zustand"

import { queryKeys } from "../queryKeys"
import { Favorite } from "../types"

const useGetFavorite = (userAddress: string) => {
  const wallet = useAccountStore((s) => s.wallet)

  const ownerAddress = wallet?.address ?? ""

  return useQuery<Favorite>({
    queryKey: queryKeys.favorite(userAddress, ownerAddress),
    queryFn: async () => {
      const url = new URL(`${apiBaseUrl}/favorites/get-favorite-user-by-owner-and-user-address`)

      url.searchParams.append("user_address", userAddress)
      url.searchParams.append("owner_address", ownerAddress)

      const res = await fetch(url.toString())

      return handleApiResponse(res)
    },
    enabled: Boolean(ownerAddress),
  })
}

export default useGetFavorite
