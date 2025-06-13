import { useQuery } from "@tanstack/react-query"

import { PulsarTokenData } from "@shotgun/types/pulsar"
import handleApiResponse from "@shotgun/utils/api"

type Args = {
  address: string
  authToken: string | null
}

const useGetSolanaWalletTokenBalancesQuery = (baseUrl: string, args: Args) => {
  return useQuery<Record<string, PulsarTokenData>>({
    queryKey: ["get-solana-wallet-token-balances", args],
    queryFn: async () => {
      const url = new URL(`${baseUrl}/wallet/solana/tokens/${args.address}/balances`)

      url.searchParams.append("prices", "true")
      url.searchParams.append("use_cache", "false")
      url.searchParams.append("add_metadata", "true")

      if (args.authToken) {
        url.searchParams.append("auth_token", args.authToken)
      }

      const res = await fetch(url.toString())

      return handleApiResponse(res)
    },
    enabled: !!args.address,
  })
}

export default useGetSolanaWalletTokenBalancesQuery
