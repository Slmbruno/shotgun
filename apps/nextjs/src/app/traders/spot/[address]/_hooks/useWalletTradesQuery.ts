import { useQueries } from "@tanstack/react-query"

import handleApiResponse from "@shotgun/utils/api"

import { solanaApiBaseUrl } from "~/constants"

export type Trade = {
  from: {
    address: string
    amount: number
    price_usd: number
    token: { name: string; image: string; symbol: string; decimals: number }
  }
  price: { usd: number; sol: number }
  program: string
  time: number
  to: {
    address: string
    amount: number
    price_usd: number
    token: { name: string; image: string; symbol: string; decimals: number }
  }
  tx: string
  volume: { usd: number; sol: number }
  wallet: string
}

const useWalletTradesQuery = (walletAddresses: string[]) => {
  return useQueries({
    queries: walletAddresses.map((walletAddress) => ({
      queryKey: ["walletTrades", walletAddress],
      queryFn: async () => {
        const res = await fetch(`${solanaApiBaseUrl}/wallet/${walletAddress}/trades`)

        return handleApiResponse<{
          cursor: string
          trades: Trade[]
        }>(res)
      },
    })),
    combine: (results) => {
      const allTrades = [] as Trade[]

      for (const result of results) {
        if (result.data) {
          allTrades.push(...result.data.trades)
        }
      }
      return {
        data: allTrades,
        pending: results.some((result) => result.isPending),
      }
    },
  })
}

export default useWalletTradesQuery
