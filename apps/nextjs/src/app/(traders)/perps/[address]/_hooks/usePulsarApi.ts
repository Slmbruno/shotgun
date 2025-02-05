import { useQuery } from "@tanstack/react-query"

import { ChainKeys } from "@shotgun/types/chains"
import handleApiResponse from "@shotgun/utils/api"

import { env } from "~/env"
import { WalletIntegration, WalletToken } from "../types"

interface PortfolioData {
  tokens: { stats: WalletToken[] }
  integrations: { stats: WalletIntegration[] }
}

export const usePulsarApi = (address: string, chain: ChainKeys) => {
  return useQuery<PortfolioData>({
    queryKey: ["pulsarApi", address],

    queryFn: async () => {
      const url = new URL(`${env.NEXT_PUBLIC_PULSAR_API_PATH}/wallet/${address}/balances`)

      url.searchParams.append("chain", chain)

      const res = await fetch(url.toString())

      return handleApiResponse(res)
    },
  })
}

export default usePulsarApi
