import { useMutation, useQueryClient } from "@tanstack/react-query"

import { apiBaseUrl } from "~/hooks/useCurrenciesApi"

import handleApiResponse, { ApiError } from "@shotgun/utils/api"
import { useAccountStore } from "@shotgun/zustand"

import { queryKeys } from "../queryKeys"
import { FavoritesList } from "../types"

type InputArgs = {
  userAddress: string
}

const useDeleteUserMutation = () => {
  const queryClient = useQueryClient()

  const wallet = useAccountStore((s) => s.wallet)

  const ownerAddress = wallet?.address ?? ""

  return useMutation<unknown, ApiError, InputArgs, FavoritesList[]>({
    mutationFn: async ({ userAddress }) => {
      const url = new URL(`${apiBaseUrl}/favorites/delete-favorite-user`)

      url.searchParams.append("user_address", userAddress)
      url.searchParams.append("owner_address", ownerAddress)

      const res = await fetch(url.toString(), {
        method: "DELETE",
        headers: {
          accept: "application/json",
          "Content-Type": "application/json",
        },
      })

      return handleApiResponse(res)
    },
    onSettled: async () => {
      await queryClient.invalidateQueries({ queryKey: queryKeys.userLists(ownerAddress) })
    },
  })
}

export default useDeleteUserMutation
