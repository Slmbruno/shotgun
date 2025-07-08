import { useMemo } from "react"
import { useQueries } from "@tanstack/react-query"

import { PULSAR_SOL_ADDRESS } from "~/app/swap/_components/Swap"

import handleApiResponse from "@shotgun/utils/api"

import { env } from "~/env"

// TODO: DUPLICATED
type PulsarTokenData = {
  raw_balance: string
  balance: string
  decimals: number | null
  metadata: {
    name?: string
    "name:": string
    symbol: string
    image: string
  }
  price: number
}

const usePortfolioBalances = (addresses: string[]) => {
  const queries = useQueries({
    queries: addresses.map((address) => ({
      queryKey: [
        "get-solana-wallet-token-balances",
        {
          address,
          authToken: env.NEXT_PUBLIC_DEV_ENV ? env.NEXT_PUBLIC_PULSAR_AUTH_TOKEN! : null,
        },
      ],
      //TODO: DUPLICATED
      queryFn: async (): Promise<Record<string, PulsarTokenData>> => {
        const url = new URL(
          `${env.NEXT_PUBLIC_PULSAR_API_URL}/wallet/solana/tokens/${address}/balances`
        )
        url.searchParams.append("prices", "true")
        url.searchParams.append("use_cache", "false")
        url.searchParams.append("add_metadata", "true")

        if (env.NEXT_PUBLIC_DEV_ENV) {
          url.searchParams.append("auth_token", env.NEXT_PUBLIC_PULSAR_AUTH_TOKEN!)
        }
        const res = await fetch(url.toString())
        return handleApiResponse(res)
      },
      enabled: !!address,
    })),
  })

  return useMemo(() => {
    const balancesByWallet: Record<string, { solValue: number; solAmount: number }> = {}

    const totalWalletBalances = queries.reduce(
      (acc, query, index) => {
        if (!query.data) return acc
        const address = addresses[index]

        if (!address) return acc

        const solData = query.data[PULSAR_SOL_ADDRESS]

        const solAmount = Number(solData?.balance ?? 0)

        const solValue = solAmount * (solData?.price ?? 0)

        balancesByWallet[address] = { solValue, solAmount }

        return {
          totalSolAmount: acc.totalSolAmount + solAmount,
          totalSolValue: acc.totalSolValue + solValue,
        }
      },
      { totalSolAmount: 0, totalSolValue: 0 }
    )

    return { totalWalletBalances, balancesByWallet }
  }, [queries, addresses])
}

export default usePortfolioBalances
