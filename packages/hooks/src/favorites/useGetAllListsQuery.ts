import { useQuery } from "@tanstack/react-query"

import { TraderType } from "@shotgun/types"
import { FavoritesList } from "@shotgun/types/favorites"
import handleApiResponse from "@shotgun/utils/api"
import { useAccountStore } from "@shotgun/zustand"

import { queryKeys } from "./queryKeys"

export type GetAllListsQueryArgs = {
  type: TraderType
}

const useGetAllListsQuery = (baseUrl: string, args: GetAllListsQueryArgs) => {
  const authToken = useAccountStore((s) => s.authToken)

  return useQuery<FavoritesList[]>({
    queryKey: queryKeys.allLists(args),
    queryFn: async () => {
      const url = new URL(`${baseUrl}/favorites/lists/all`)

      url.searchParams.append("type", args.type)

      const res = await fetch(url.toString(), {
        headers: {
          accept: "application/json",
          Authorization: `Bearer ${authToken}`,
        },
      })

      return handleApiResponse(res)
    },
    enabled: !!authToken,
  })
}

export default useGetAllListsQuery
