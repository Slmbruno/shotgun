import { useQuery } from "@tanstack/react-query"

import handleApiResponse from "@shotgun/utils/api"

type Args = {
  address: string
  prices: boolean
  useCache: boolean
  authToken: string
}

const useGetSolanaWalletTokenBalancesQuery = (baseUrl: string, args: Args) => {
  return useQuery<
    Record<
      string,
      {
        raw_balance: string
        decimals: number
        balance: string
      }
    >
  >({
    queryKey: ["get-solana-wallet-token-balances", args],
    queryFn: async () => {
      const url = new URL(`${baseUrl}/wallet/solana/tokens/${args.address}/balances`)

      url.searchParams.append("prices", args.prices.toString())
      url.searchParams.append("use_cache", args.useCache.toString())
      // url.searchParams.append("auth_token", args.authToken)

      const res = await fetch(url.toString())

      return handleApiResponse(res)
    },
    enabled: !!args.address,
  })
}

export default useGetSolanaWalletTokenBalancesQuery
