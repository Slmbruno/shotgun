import { useMemo } from "react"

import { useGetWalletBalancesQuery } from "@shotgun/hooks/spot"

import { solanaApiBaseUrl } from "~/constants"
import { SOL_ADDRESS, USDC_SOL_ADDRESS } from "~/constants/solana"

const useWalletBalances = (walletAddress: string) => {
  const queries = useGetWalletBalancesQuery(solanaApiBaseUrl, {
    addresses: [walletAddress],
  })

  return useMemo(() => {
    const soolData = queries.data[walletAddress]?.[SOL_ADDRESS]
    const usdcData = queries.data[walletAddress]?.[USDC_SOL_ADDRESS]

    const balance = Number(soolData?.balance ?? 0)
    const price = Number(soolData?.price ?? 0)

    const usdcBalance = Number(usdcData?.balance ?? 0)
    const usdcPrice = Number(usdcData?.price ?? 0)

    return {
      totalSolAmount: balance,
      totalSolValue: balance * price,
      solValue: price,
      usdcBalance,
      usdcValue: usdcBalance * usdcPrice,
    }
  }, [queries.data, walletAddress])
}

export default useWalletBalances
