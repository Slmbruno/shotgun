import { useQueries, useQuery } from "@tanstack/react-query"

import { PulsarTokenData } from "@shotgun/types/pulsar"
import handleApiResponse from "@shotgun/utils/api"

async function fetchWalletBalances(
  baseUrl: string,
  address: string
): Promise<Record<string, PulsarTokenData>> {
  const url = new URL(`${baseUrl}/wallet/${address}/tokens/balances`)

  url.searchParams.append("prices", "true")
  url.searchParams.append("use_cache", "false")
  url.searchParams.append("add_metadata", "true")

  const res = await fetch(url.toString())

  return handleApiResponse(res)
}

type Args = {
  address: string
}

const useGetSolanaWalletTokenBalancesQuery = (baseUrl: string, args: Args) => {
  return useQuery({
    queryKey: ["get-solana-wallet-token-balances", args] as const,
    queryFn: () => fetchWalletBalances(baseUrl, args.address),
    enabled: !!args.address,
  })
}

type BatchArgs = {
  addresses: string[]
}

export const useGetBatchSolanaWalletTokenBalancesQuery = (baseUrl: string, args: BatchArgs) => {
  return useQueries({
    queries: args.addresses.map((address) => ({
      queryKey: ["get-solana-wallet-token-balances", address],
      queryFn: () => fetchWalletBalances(baseUrl, address),
      enabled: !!address,
      retry: false,
    })),
    combine: (results) => {
      const balances = results.reduce(
        (acc, result, index) => {
          if (result.data) {
            acc[args.addresses[index] ?? ""] = result.data
          }
          return acc
        },
        {} as Record<string, Record<string, PulsarTokenData>>
      )

      return {
        data: balances,
        pending: results.some((result) => result.isPending),
      }
    },
  })
}

export default useGetSolanaWalletTokenBalancesQuery
