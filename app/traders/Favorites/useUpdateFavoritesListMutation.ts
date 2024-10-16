import { useMutation, useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"

import { apiBaseUrl } from "../../../hooks/useCurrenciesApi"
import { useSettingsStore } from "../../../stores"
import handleApiResponse, { ApiError } from "../../../utils/api"
import { queryKeys } from "../../overview/queryKeys"

type InputArgs = {
  listId: string
  name: string
}

// TODO => optimistic update
const useUpdateFavoritesListMutation = () => {
  const queryClient = useQueryClient()

  const wallet = useSettingsStore((s) => s.wallet)

  return useMutation<unknown, ApiError, InputArgs>({
    mutationFn: async ({ listId, name }) => {
      const res = await fetch(
        `${apiBaseUrl}/favorites/update_list?list_id=${listId}&name=${name}`,
        {
          method: "PUT",
          headers: {
            accept: "application/json",
            "Content-Type": "application/json",
          },
        }
      )

      return handleApiResponse(res)
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.favoritesList(wallet?.address || "") })
      toast("List updated successfully")
    },
  })
}

export default useUpdateFavoritesListMutation
