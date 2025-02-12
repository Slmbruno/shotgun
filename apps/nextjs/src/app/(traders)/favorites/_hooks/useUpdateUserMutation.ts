import { useMutation, useQueryClient } from "@tanstack/react-query"

import { apiBaseUrl } from "~/hooks/useCurrenciesApi"

import handleApiResponse, { ApiError } from "@shotgun/utils/api"
import { useAccountStore } from "@shotgun/zustand"

import { queryKeys } from "../queryKeys"

export type UpdateFavoritesListMutationInputArgs = {
  name: string
  userAddress: string
}

const useUpdateUserMutation = () => {
  const queryClient = useQueryClient()

  const wallet = useAccountStore((s) => s.wallet)

  const ownerAddress = wallet?.address ?? ""

  return useMutation<unknown, ApiError, UpdateFavoritesListMutationInputArgs>({
    mutationKey: ["updateFavoritesListMutation"],
    mutationFn: async ({ name, userAddress }) => {
      const url = new URL(`${apiBaseUrl}/favorites/update-favorite-user`)

      url.searchParams.append("user_address", userAddress)
      url.searchParams.append("owner_address", ownerAddress)
      url.searchParams.append("user_name", name)

      const res = await fetch(url.toString(), {
        method: "PUT",
        headers: {
          accept: "application/json",
          "Content-Type": "application/json",
        },
      })

      return handleApiResponse(res)
    },
    //TODO: optimistic update
    onSettled: async (data, error, variables) => {
      return await Promise.all([
        queryClient.invalidateQueries({
          queryKey: queryKeys.userLists(ownerAddress),
        }),
        queryClient.invalidateQueries({
          queryKey: queryKeys.favoritesLists(ownerAddress),
        }),
        queryClient.invalidateQueries({
          queryKey: queryKeys.favorite(variables.userAddress, ownerAddress),
        }),
      ])
    },
  })
}

export default useUpdateUserMutation
