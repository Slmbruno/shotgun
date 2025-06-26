import useLocalStorageState from "use-local-storage-state"

export const useFavoriteAssets = () => {
  return useLocalStorageState<{ address: string; denom: string; poolAddress: string }[]>(
    "favorite_spot_assets",
    {
      defaultValue: [],
    }
  )
}
