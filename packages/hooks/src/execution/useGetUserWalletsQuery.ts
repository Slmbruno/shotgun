import { useQuery } from "@tanstack/react-query"

import { Wallet } from "@shotgun/types/account"
import { ChainKeys } from "@shotgun/types/chains"
import handleApiResponse from "@shotgun/utils/api"
import { useAccountStore } from "@shotgun/zustand"

import { queryKeys } from "./queryKeys"

const useGetUserWalletsQuery = (baseUrl: string) => {
  const authToken = useAccountStore((s) => s.authToken)

  const activeWallets = useAccountStore((s) => s.activeWallets)
  const { setActiveWallet, setPrimaryWallet, setActiveWallets } = useAccountStore((s) => s.actions)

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
        const spotWallet = data.find((w) => w.chain === ChainKeys.SOLANA)
        const isDataDifferent = activeWallets.some(
          (w) => !data.some((wallet) => wallet.address === w)
        )

        // Fix local storage with mixed data
        if (isDataDifferent) {
          setActiveWallets(data.filter((w) => w.chain === ChainKeys.SOLANA).map((w) => w.address))
          if (spotWallet) {
            setPrimaryWallet(spotWallet.address)
          }
        }

        // Set active and primary wallet if none are set
        if (activeWallets.length < 1) {
          if (spotWallet) {
            setActiveWallet(spotWallet.address)
            setPrimaryWallet(spotWallet.address)
          }
        }

        return data
      })
    },
    enabled: !!authToken,
  })
}

export default useGetUserWalletsQuery
