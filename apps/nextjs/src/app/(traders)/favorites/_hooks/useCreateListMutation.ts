import { useMutation, useQueryClient } from "@tanstack/react-query"

import { apiBaseUrl } from "~/hooks/useCurrenciesApi"

import handleApiResponse, { ApiError } from "@shotgun/utils/api"
import { useAccountStore } from "@shotgun/zustand"

import { queryKeys } from "../queryKeys"

export type AddFavoritesMutationInputArgs = {
  name: string
  favWalletAddress?: string
}

const useCreateListMutation = () => {
  const queryClient = useQueryClient()

  const wallet = useAccountStore((s) => s.wallet)

  const ownerAddress = wallet?.address ?? ""

  return useMutation<unknown, ApiError, AddFavoritesMutationInputArgs>({
    mutationKey: ["addFavoritesListMutation"],
    mutationFn: async ({ name }) => {
      const url = new URL(`${apiBaseUrl}/favorites/create-new-list`)

      url.searchParams.append("owner_address", ownerAddress)
      url.searchParams.append("favorite_list_name", name)

      const res = await fetch(url.toString(), {
        method: "POST",
        headers: {
          accept: "application/json",
          "Content-Type": "application/json",
        },
      })

      return handleApiResponse(res)
    },
    onSettled: async () => {
      return await queryClient.invalidateQueries({
        queryKey: queryKeys.userLists(ownerAddress),
      })
    },
  })
}

export default useCreateListMutation
