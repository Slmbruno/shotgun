import { useMutation, useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"

import { apiBaseUrl } from "../../../hooks/useCurrenciesApi"
import { useSettingsStore } from "../../../stores"
import handleApiResponse, { ApiError } from "../../../utils/api"
import { queryKeys } from "../../overview/queryKeys"

type InputArgs = {
  listId: string
}

const useDeleteFavoritesListMutation = () => {
  const queryClient = useQueryClient()

  const wallet = useSettingsStore((s) => s.wallet)

  return useMutation<unknown, ApiError, InputArgs>({
    mutationFn: async ({ listId }) => {
      const url = new URL(`${apiBaseUrl}/favorites/delete_list`)

      url.searchParams.append("list_id", listId)

      const res = await fetch(url.toString(), {
        method: "DELETE",
        headers: {
          accept: "application/json",
          "Content-Type": "application/json",
        },
      })

      return handleApiResponse(res)
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.favoritesList(wallet?.address || "") })
      toast("List deleted successfully")
    },
  })
}

export default useDeleteFavoritesListMutation
