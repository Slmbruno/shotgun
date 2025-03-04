import { useMutation } from "@tanstack/react-query"

import { FavoritesList } from "@shotgun/types/favorites"
import handleApiResponse, { ApiError } from "@shotgun/utils/api"
import { useAccountStore } from "@shotgun/zustand"

type InputArgs = {
  id: string
}

const useDeleteListMutation = (baseUrl: string) => {
  //   const queryClient = useQueryClient()

  const authToken = useAccountStore((s) => s.authToken)

  return useMutation<unknown, ApiError, InputArgs, FavoritesList[]>({
    mutationFn: async ({ id }) => {
      const url = new URL(`${baseUrl}/favorites/lists/${id}/delete`)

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
    // onMutate: async ({ listId }) => {
    //   // Cancel any outgoing refetches (so they don't overwrite our optimistic update)
    //   await queryClient.cancelQueries({ queryKey })

    //   // Snapshot the previous value
    //   const previous = queryClient.getQueryData<FavoritesList[]>(queryKey)

    //   // Optimistically update to the new value
    //   queryClient.setQueryData<FavoritesList[]>(queryKey, (old) =>
    //     old?.filter((list) => list.id !== listId)
    //   )

    //   // Return a context object with the snapshotted value
    //   return previous
    // },
    // // If the mutation fails, use the context returned from onMutate to roll back
    // onError: (err, data, context) => {
    //   queryClient.setQueryData(queryKey, context)
    // },
    // onSettled: async () => {
    //   await queryClient.invalidateQueries({ queryKey })
    // },
  })
}

export default useDeleteListMutation
