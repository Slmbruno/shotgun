import { useMutation } from "@tanstack/react-query"

import { FavoritesList } from "@shotgun/types/favorites"
import handleApiResponse from "@shotgun/utils/api"
import { useAccountStore } from "@shotgun/zustand"

type InputArgs = {
  id: string
  favorite_id: string
}

const useAddToListMutation = (baseUrl: string) => {
  const authToken = useAccountStore((s) => s.authToken)

  // const queryClient = useQueryClient()

  // const queryKey = queryKeys.userLists(wallet?.address ?? "")

  return useMutation<FavoritesList[], unknown, InputArgs>({
    mutationFn: async ({ id, favorite_id }) => {
      const url = new URL(`${baseUrl}/favorites/lists/${id}/add-favorite`)

      const res = await fetch(url.toString(), {
        method: "POST",
        headers: {
          accept: "application/json",
          "Content-Type": "application/json",
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify({ favorite_id }),
      })

      return handleApiResponse(res)
    },
    //   onMutate: async ({ listId, userAddress }) => {
    //     // Cancel any outgoing refetches (so they don't overwrite our optimistic update)
    //     await queryClient.cancelQueries({ queryKey })

    //     // Snapshot the previous value
    //     const previous = queryClient.getQueryData<FavoritesList[]>(queryKey)

    //     if (previous) {
    //       // Optimistically update to the new value
    //       queryClient.setQueryData<FavoritesList[]>(queryKey, (old) =>
    //         old?.map((list) => {
    //           if (list.id === listId) {
    //             return {
    //               ...list,
    //               list_users: [...list.favorite_users_list, userAddress],
    //             }
    //           }

    //           return list
    //         })
    //       )
    //     }

    //     // Return a context object with the snapshotted value
    //     return previous
    //   },
    //   // If the mutation fails, use the context returned from onMutate to roll back
    //   onError: (err, data, context) => {
    //     queryClient.setQueryData(queryKey, context)
    //   },
    //   onSettled: async () => {
    //     await queryClient.invalidateQueries({ queryKey })
    //   },
  })
}

export default useAddToListMutation
