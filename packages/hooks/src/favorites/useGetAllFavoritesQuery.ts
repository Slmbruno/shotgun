import { useQuery } from "@tanstack/react-query"

import { TraderType } from "@shotgun/types"
import {
  BackendFavorite,
  Favorite,
  FavoriteExtraData,
  FavoriteExtraDataSchema,
} from "@shotgun/types/favorites"
import handleApiResponse from "@shotgun/utils/api"
import { useAccountStore } from "@shotgun/zustand"

import { queryKeys } from "./queryKeys"

export type GetAllFavoritesQueryArgs = {
  type: TraderType
}

const useGetAllFavoritesQuery = (baseUrl: string, args: GetAllFavoritesQueryArgs) => {
  const authToken = useAccountStore((s) => s.authToken)

  return useQuery<Favorite[], Error>({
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

      const rawFavorites = await handleApiResponse<BackendFavorite[]>(res)

      const mappedData: Favorite[] = rawFavorites.map((favorite) => {
        let parsedExtra = FavoriteExtraDataSchema.parse({}) // Initialize with empty object to trigger Zod defaults

        if (favorite.extra) {
          try {
            const rawParsed = JSON.parse(favorite.extra) as FavoriteExtraData
            const validationResult = FavoriteExtraDataSchema.safeParse(rawParsed)

            if (validationResult.success) {
              parsedExtra = validationResult.data
            }
          } catch {
            console.error("Failed to JSON.parse favorite extra string")
          }
        }

        return { ...favorite, extra: parsedExtra }
      })

      return mappedData
    },
    enabled: !!authToken,
  })
}

export default useGetAllFavoritesQuery
