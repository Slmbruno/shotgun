import { useQuery } from "@tanstack/react-query"

import { TraderType } from "@shotgun/types"
import handleApiResponse from "@shotgun/utils/api"
import { useAccountStore } from "@shotgun/zustand"

import { queryKeys } from "./queryKeys"

export type GetAllFavoritesQueryArgs = {
  wallet: string
  type: TraderType
}

const useFollowersCountQuery = (baseUrl: string, args: GetAllFavoritesQueryArgs) => {
  const authToken = useAccountStore((s) => s.authToken)

  return useQuery<{ wallet: string; count: number }>({
    queryKey: queryKeys.allFavorites(args),
    queryFn: async () => {
      const url = new URL(`${baseUrl}/favorites/favorited/${args.wallet}/count`)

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

export default useFollowersCountQuery
