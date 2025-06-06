import { useQuery } from "@tanstack/react-query"

import { Wallet } from "@shotgun/types/account"
import handleApiResponse from "@shotgun/utils/api"
import { useAccountStore } from "@shotgun/zustand"

import { queryKeys } from "./queryKeys"

export type GetUserWalletsQueryArgs = {
  orgId: string
  userId: string
}

const useGetCopyWalletsQuery = (baseUrl: string) => {
  const authToken = useAccountStore((s) => s.authToken)

  const orgId = useAccountStore((s) => s.profile?.execution?.organization_id) ?? ""
  const userId = useAccountStore((s) => s.profile?.execution?.user_id) ?? ""

  return useQuery<Wallet[]>({
    queryKey: queryKeys.getCopyWallets({ orgId, userId }),
    queryFn: async () => {
      const url = new URL(`${baseUrl}/orgs/${orgId}/users/${userId}/copy_trade`)

      const res = await fetch(url.toString(), {
        headers: {
          accept: "application/json",
          "Content-Type": "application/json",
          Authorization: `Bearer ${authToken}`,
        },
      })

      return handleApiResponse(res)
    },
    enabled: !!authToken && !!orgId && !!userId,
  })
}

export default useGetCopyWalletsQuery
