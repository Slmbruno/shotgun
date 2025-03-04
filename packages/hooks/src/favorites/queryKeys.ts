import { GetAllFavoritesQueryArgs } from "./useGetAllFavoritesQuery"
import { GetAllListsQueryArgs } from "./useGetAllListsQuery"

export const queryKeys = {
  allLists: (args: GetAllListsQueryArgs) => ["allLists", args],
  allFavorites: (args: GetAllFavoritesQueryArgs) => ["allFavorites", args],
}
