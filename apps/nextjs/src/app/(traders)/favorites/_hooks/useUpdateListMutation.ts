import { useMutation, useQueryClient } from "@tanstack/react-query"

import { apiBaseUrl } from "~/hooks/useCurrenciesApi"

import handleApiResponse, { ApiError } from "@shotgun/utils/api"
import { useAccountStore } from "@shotgun/zustand"

import { queryKeys } from "../queryKeys"

export type UpdateFavoritesListMutationInputArgs = {
  name: string
  listId: string
}

const useUpdateListMutation = () => {
  const queryClient = useQueryClient()

  const wallet = useAccountStore((s) => s.wallet)

  const ownerAddress = wallet?.address ?? ""

  return useMutation<unknown, ApiError, UpdateFavoritesListMutationInputArgs>({
    mutationKey: ["updateFavoritesListMutation"],
    mutationFn: async ({ name, listId }) => {
      const url = new URL(`${apiBaseUrl}/favorites/update-list`)

      url.searchParams.append("name", name)
      url.searchParams.append("list_id", listId)

      const res = await fetch(url.toString(), {
        method: "PUT",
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

export default useUpdateListMutation
