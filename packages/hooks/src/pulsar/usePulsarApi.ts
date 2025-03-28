import { useQuery } from "@tanstack/react-query"

import { ChainKeys } from "@shotgun/types/chains"
import { WalletIntegration, WalletToken } from "@shotgun/types/pulsar"
import handleApiResponse from "@shotgun/utils/api"

interface PortfolioData {
  tokens: { stats: WalletToken[] }
  integrations: { stats: WalletIntegration[] }
}

export const usePulsarApi = (
  baseUrl: string,
  address: string,
  chain: ChainKeys,
  authToken?: string
) => {
  return useQuery<PortfolioData>({
    queryKey: ["pulsarApi", address, chain],

    queryFn: async () => {
      const url = new URL(`${baseUrl}/wallet/${address}/balances`)

      url.searchParams.append("chain", chain)
      authToken && url.searchParams.append("auth_token", authToken)

      const res = await fetch(url.toString())

      return handleApiResponse(res)
    },
  })
}

export default usePulsarApi
