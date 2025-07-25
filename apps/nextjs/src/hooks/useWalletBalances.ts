import { useMemo } from "react"

import { useGetSolanaWalletTokenBalancesQuery } from "@shotgun/hooks/pulsar"

import { solanaApiBaseUrl } from "~/constants"
import { SOL_ADDRESS } from "~/constants/solana"

const useWalletBalances = (walletAddress: string) => {
  const { data: walletBalances } = useGetSolanaWalletTokenBalancesQuery(solanaApiBaseUrl, {
    address: walletAddress,
  })

  return useMemo(() => {
    const data = walletBalances?.[SOL_ADDRESS]

    const balance = Number(data?.balance ?? 0)
    const price = Number(data?.price ?? 0)

    return {
      totalSolAmount: balance,
      totalSolValue: balance * price,
      solValue: price,
    }
  }, [walletBalances])
}

export default useWalletBalances
