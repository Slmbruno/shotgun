import { useQuery } from "@tanstack/react-query"

import { Wallet } from "@shotgun/types/account"
import handleApiResponse from "@shotgun/utils/api"
import { useAccountStore } from "@shotgun/zustand"

import { queryKeys } from "./queryKeys"

const useGetCopyWalletsQuery = (baseUrl: string) => {
  const authToken = useAccountStore((s) => s.authToken)

  return useQuery<Wallet[]>({
    queryKey: queryKeys.getCopyWallets,
    queryFn: async () => {
      const url = new URL(`${baseUrl}/me/copy_trade`)

      const res = await fetch(url.toString(), {
        headers: {
          accept: "application/json",
          "Content-Type": "application/json",
          Authorization: `Bearer ${authToken}`,
        },
      })

      return handleApiResponse(res)
    },
    enabled: !!authToken,
  })
}

export default useGetCopyWalletsQuery
