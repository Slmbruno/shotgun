import { useQueries, UseQueryOptions } from "@tanstack/react-query"

import { TokenBalances, WalletBalances } from "@shotgun/types/pulsar"
import handleApiResponse from "@shotgun/utils/api"

type BatchArgs = {
  addresses: string[]
}

const useGetWalletBalancesQuery = (
  baseUrl: string,
  args: BatchArgs,
  queryOptions?: Partial<UseQueryOptions<TokenBalances, Error>>
) => {
  return useQueries({
    queries: args.addresses.map((address) => ({
      queryKey: ["wallet-token-balances", address],
      queryFn: async () => {
        const url = new URL(`${baseUrl}/wallet/${address}/tokens/balances`)

        url.searchParams.append("prices", "true")
        url.searchParams.append("use_cache", "false")
        url.searchParams.append("add_metadata", "true")

        const res = await fetch(url.toString())

        return handleApiResponse<TokenBalances>(res)
      },
      enabled: !!address && queryOptions?.enabled,
      retry: false,
      ...queryOptions,
    })),
    combine: (results): { data: WalletBalances; pending: boolean } => {
      const balances = results.reduce((acc, result, index) => {
        if (result.data) {
          acc[args.addresses[index] ?? ""] = result.data
        }
        return acc
      }, {} as WalletBalances)

      return { data: balances, pending: results.some((result) => result.isPending) }
    },
  })
}

export default useGetWalletBalancesQuery
