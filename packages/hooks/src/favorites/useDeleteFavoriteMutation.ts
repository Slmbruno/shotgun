import { useMutation } from "@tanstack/react-query"

import { FavoritesList } from "@shotgun/types/favorites"
import handleApiResponse, { ApiError } from "@shotgun/utils/api"
import { useAccountStore } from "@shotgun/zustand"

type InputArgs = {
  id: string
}

const useDeleteFavoriteMutation = (baseUrl: string) => {
  // const queryClient = useQueryClient()

  const authToken = useAccountStore((s) => s.authToken)

  return useMutation<unknown, ApiError, InputArgs, FavoritesList[]>({
    mutationFn: async ({ id }) => {
      const url = new URL(`${baseUrl}/favorites/${id}/delete`)

      const res = await fetch(url.toString(), {
        method: "DELETE",
        headers: {
          accept: "application/json",
          "Content-Type": "application/json",
          Authorization: `Bearer ${authToken}`,
        },
      })

      return handleApiResponse(res)
    },
    // onSettled: async () => {
    //   await queryClient.invalidateQueries({ queryKey: queryKeys.userLists(ownerAddress) })
    // },
  })
}

export default useDeleteFavoriteMutation
