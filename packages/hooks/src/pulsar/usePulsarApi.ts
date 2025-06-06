import { useQueries } from "@tanstack/react-query"

import { ChainKeys } from "@shotgun/types/chains"
import { WalletIntegration, WalletToken } from "@shotgun/types/pulsar"
import handleApiResponse from "@shotgun/utils/api"

interface PortfolioData {
  tokens: { stats: WalletToken[] }
  integrations: { stats: WalletIntegration[] }
}

interface CombinedResult {
  isLoading: boolean
  data: PortfolioData
}

export const usePulsarApi = (
  baseUrl: string,
  address: string,
  chains: ChainKeys[],
  authToken?: string
): CombinedResult => {
  const results = useQueries({
    queries: chains.map((chain) => ({
      queryKey: ["pulsarApi", address, chain],
      queryFn: async () => {
        const url = new URL(`${baseUrl}/wallet/${address}/balances`)

        url.searchParams.append("chain", chain)
        authToken && url.searchParams.append("auth_token", authToken)

        const res = await fetch(url.toString())

        return handleApiResponse<PortfolioData>(res)
      },
      enabled: !!authToken && !!address,
    })),
  })

  const combinedData: PortfolioData = {
    tokens: { stats: [] },
    integrations: { stats: [] },
  }

  results.forEach((query) => {
    if (!query.data) return

    combinedData.tokens.stats.push(...query.data.tokens.stats)
    combinedData.integrations.stats.push(...query.data.integrations.stats)
  })

  return {
    isLoading: results.some((query) => query.isLoading),
    data: combinedData,
  }
}

export default usePulsarApi
