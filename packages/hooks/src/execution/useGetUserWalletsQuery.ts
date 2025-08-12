import { useQuery } from "@tanstack/react-query"

import { Wallet } from "@shotgun/types/account"
import handleApiResponse from "@shotgun/utils/api"
import { useAccountStore } from "@shotgun/zustand"

import { queryKeys } from "./queryKeys"

const useGetUserWalletsQuery = (baseUrl: string) => {
  const authToken = useAccountStore((s) => s.authToken)

  const activeWallets = useAccountStore((s) => s.activeWallets)
  const { setActiveWallet } = useAccountStore((s) => s.actions)

  return useQuery<Wallet[]>({
    queryKey: queryKeys.getUserWallets,
    queryFn: async () => {
      const url = new URL(`${baseUrl}/users/me/wallets`)

      const res = await fetch(url.toString(), {
        headers: {
          accept: "application/json",
          "Content-Type": "application/json",
          Authorization: `Bearer ${authToken}`,
        },
      })

      return await handleApiResponse<Wallet[]>(res).then((data) => {
        // Temp store fix for active wallets
        activeWallets.forEach((wallet) => {
          if (!data.find((w) => w.address === wallet)) {
            setActiveWallet(wallet)
          }
        })

        return data
      })
    },
    enabled: !!authToken,
  })
}

export default useGetUserWalletsQuery
