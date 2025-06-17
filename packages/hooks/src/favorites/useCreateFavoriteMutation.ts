import { useMutation, useQueryClient } from "@tanstack/react-query"

import { TraderType } from "@shotgun/types"
import { Favorite } from "@shotgun/types/favorites"
import { PerpsProtocolKeys, ProtocolKeys, SpotProtocolKeys } from "@shotgun/types/protocols"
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

      const favoriteUser: Omit<Favorite, "_id"> = {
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
      }

      console.log(favoriteUser)

      const res = await fetch(url.toString(), {
        method: "POST",
        headers: {
          accept: "application/json",
          "Content-Type": "application/json",
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify(favoriteUser),
      })

      return handleApiResponse(res)
    },
    onMutate: async ({ address, name }) => {
      // Cancel any outgoing refetches (so they don't overwrite our optimistic update)
      await queryClient.cancelQueries({ queryKey })

      // Snapshot the previous value
      const previous = queryClient.getQueryData<Favorite[]>(queryKey)

      if (previous) {
        const newFavorite: Favorite =
          args.type === TraderType.PERPS
            ? {
                wallet: address,
                name,
                type: args.type,
                protocol: args.protocol,
                _id: `temp-${Date.now()}`,
              }
            : {
                wallet: address,
                name,
                type: args.type,
                protocol: args.protocol,
                _id: `temp-${Date.now()}`,
              }
        // Optimistically update to the new value
        queryClient.setQueryData<Favorite[]>(queryKey, (old) => {
          if (old) {
            return [...old, newFavorite]
          }
          return [newFavorite]
        })
      }

      // Return a context object with the snapshotted value
      return previous
    },
    // If the mutation fails, use the context returned from onMutate to roll back
    onError: (err, data, context) => {
      queryClient.setQueryData(queryKey, context)
    },
    onSettled: async () => {
      await queryClient.invalidateQueries({ queryKey })
    },
  })
}

export default useCreateFavoriteMutation
