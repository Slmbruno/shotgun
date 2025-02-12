import { useQuery } from "@tanstack/react-query"

import { apiBaseUrl } from "~/hooks/useCurrenciesApi"

import handleApiResponse from "@shotgun/utils/api"
import { useAccountStore } from "@shotgun/zustand"

import { queryKeys } from "../queryKeys"
import { FavoritesList } from "../types"

const useGetUserLists = () => {
  const wallet = useAccountStore((s) => s.wallet)

  const ownerAddress = wallet?.address ?? ""

  return useQuery<FavoritesList[]>({
    queryKey: queryKeys.userLists(ownerAddress),
    queryFn: async () => {
      const url = new URL(`${apiBaseUrl}/favorites/get-lists-by-owner-address`)

      url.searchParams.append("owner_address", ownerAddress)

      const res = await fetch(url.toString())

      return handleApiResponse(res)
    },
    enabled: Boolean(wallet),
  })
}

export default useGetUserLists
