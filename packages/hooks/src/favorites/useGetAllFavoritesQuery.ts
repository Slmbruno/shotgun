import { useQuery } from "@tanstack/react-query"

import { TraderType } from "@shotgun/types"
import { Favorite } from "@shotgun/types/favorites"
import handleApiResponse from "@shotgun/utils/api"
import { useAccountStore } from "@shotgun/zustand"

import { queryKeys } from "./queryKeys"

export type GetAllFavoritesQueryArgs = {
  type: TraderType
}

const useGetAllFavoritesQuery = (baseUrl: string, args: GetAllFavoritesQueryArgs) => {
  const authToken = useAccountStore((s) => s.authToken)

  return useQuery<Favorite[]>({
    queryKey: queryKeys.allFavorites(args),
    queryFn: async () => {
      const url = new URL(`${baseUrl}/favorites/all`)

      url.searchParams.append("type", args.type)

      const res = await fetch(url.toString(), {
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${authToken}`,
        },
      })

      return handleApiResponse(res)
    },
    enabled: !!authToken,
  })
}

export default useGetAllFavoritesQuery
