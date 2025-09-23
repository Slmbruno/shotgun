import { useMutation, useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"

import { TraderType } from "@shotgun/types"
import { Favorite } from "@shotgun/types/favorites"
import { PerpsProtocolKeys, ProtocolKeys, SpotProtocolKeys } from "@shotgun/types/protocols"
import { getRandomEmoji } from "@shotgun/utils"
import handleApiResponse from "@shotgun/utils/api"
import { useAccountStore } from "@shotgun/zustand"

import { queryKeys } from "./queryKeys"

type InputArgs = {
  address: string
  protocol: ProtocolKeys
  name?: string
}

const useCreateFavoriteMutation = (
  baseUrl: string,
  args:
    | { type: TraderType.PERPS; protocol: PerpsProtocolKeys }
    | { type: TraderType.SPOT; protocol: SpotProtocolKeys }
) => {
  const authToken = useAccountStore((s) => s.authToken)

  const queryClient = useQueryClient()
  const queryKey = queryKeys.allFavorites({ type: args.type })

  return useMutation<Favorite, unknown, InputArgs>({
    mutationFn: async ({ address, name }) => {
      const url = new URL(`${baseUrl}/favorites/create`)

      url.searchParams.append("protocol", args.protocol)

      const res = await fetch(url.toString(), {
        method: "POST",
        headers: {
          accept: "application/json",
          "Content-Type": "application/json",
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify({
          wallet: address,
          name,
          ...(args.type === TraderType.PERPS //TODO: check all of these types
            ? {
                type: TraderType.PERPS,
                protocol: args.protocol,
              }
            : {
                type: TraderType.SPOT,
                protocol: args.protocol,
              }),
          extra: JSON.stringify({
            bubbles: { active: true },
            notifications: { active: true },
            emoji: getRandomEmoji(),
          }),
        }),
      })

      return handleApiResponse(res)
    },
    // onMutate: async (newEntry) => {
    //   // Cancel any outgoing refetches (so they don't overwrite our optimistic update)
    //   await queryClient.cancelQueries({ queryKey })

    //   // Snapshot the previous value
    //   const previous = queryClient.getQueryData(queryKey)

    //   const newFavorite = {
    //     wallet: newEntry.address,
    //     name: newEntry.name,
    //     type: args.type,
    //     protocol: args.protocol,
    //     _id: `optimistic-${newEntry.address}-${args.protocol}`,
    //   } as Favorite

    //   // Optimistically update to the new value
    //   queryClient.setQueryData<Favorite[]>(queryKey, (old) => [...(old ?? []), newFavorite])

    //   // Return a context object with the snapshotted value
    //   return previous
    // },
    // If the mutation fails, use the context returned from onMutate to roll back
    onError: (err, newFavorite, context) => {
      toast.error("Failed to create favorite")
      queryClient.setQueryData(queryKey, context)
    },
    // Always refetch after error or success:
    onSettled: () => queryClient.invalidateQueries({ queryKey }),
    onSuccess: () => {
      toast.success("Favorite successfully created")
    },
  })
}

export default useCreateFavoriteMutation
