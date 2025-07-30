import { useMemo } from "react"

import { useGetWalletBalancesQuery } from "@shotgun/hooks/spot"

import { solanaApiBaseUrl } from "~/constants"
import { SOL_ADDRESS } from "~/constants/solana"

const useWalletBalances = (walletAddress: string) => {
  const queries = useGetWalletBalancesQuery(solanaApiBaseUrl, {
    addresses: [walletAddress],
  })

  return useMemo(() => {
    const data = queries.data[walletAddress]?.[SOL_ADDRESS]

    const balance = Number(data?.balance ?? 0)
    const price = Number(data?.price ?? 0)

    return {
      totalSolAmount: balance,
      totalSolValue: balance * price,
      solValue: price,
    }
  }, [queries.data, walletAddress])
}

export default useWalletBalances
