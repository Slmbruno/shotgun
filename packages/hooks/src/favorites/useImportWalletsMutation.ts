import { useMutation, useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"

import { TraderType } from "@shotgun/types"
import { FavoritesList, WalletToImport } from "@shotgun/types/favorites"
import handleApiResponse from "@shotgun/utils/api"
import { useAccountStore } from "@shotgun/zustand"

import { queryKeys } from "./queryKeys"

type ImportWalletsMutationArgs = {
  type: TraderType
}

const useImportWalletsMutation = (baseUrl: string, args: ImportWalletsMutationArgs) => {
  const authToken = useAccountStore((s) => s.authToken)

  const queryClient = useQueryClient()

  const queryKey = queryKeys.allLists({ type: args.type })

  return useMutation<FavoritesList[], unknown, WalletToImport[]>({
    mutationFn: async (wallets) => {
      const url = new URL(`${baseUrl}/favorites/import`)

      const res = await fetch(url.toString(), {
        method: "POST",
        headers: {
          accept: "application/json",
          "Content-Type": "application/json",
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify(wallets),
      })

      return handleApiResponse(res)
    },
    onSuccess: () => {
      toast.success("Wallets imported successfully")
    },
    onError: (err, data, context) => {
      queryClient.setQueryData(queryKey, context)
      toast.error("Failed to import wallets")
    },
    onSettled: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey }),
        queryClient.invalidateQueries({ queryKey: queryKeys.allFavorites({ type: args.type }) }),
      ])
    },
  })
}

export default useImportWalletsMutation
