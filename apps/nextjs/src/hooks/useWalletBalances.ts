import { useMemo } from "react"

import { useGetSolanaWalletTokenBalancesQuery } from "@shotgun/hooks/pulsar"

import { PULSAR_SOL_ADDRESS } from "~/app/swap/_components/Swap"

import { env } from "~/env"

const useWalletBalances = (walletAddress: string) => {
  const { data: walletBalances } = useGetSolanaWalletTokenBalancesQuery(
    env.NEXT_PUBLIC_PULSAR_API_URL,
    {
      address: walletAddress,
      authToken: env.NEXT_PUBLIC_DEV_ENV ? env.NEXT_PUBLIC_PULSAR_AUTH_TOKEN! : null,
    }
  )

  const { totalSolAmount, totalSolValue } = useMemo(() => {
    const data = walletBalances?.[PULSAR_SOL_ADDRESS]

    const balance = Number(data?.balance ?? 0)
    const price = Number(data?.price ?? 0)

    return {
      totalSolAmount: balance,
      totalSolValue: balance * price,
    }
  }, [walletBalances])
  return { totalSolAmount, totalSolValue }
}

export default useWalletBalances
