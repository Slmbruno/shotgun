import { useQueries } from "@tanstack/react-query"

import { SpotTradesResponse } from "node_modules/@shotgun/hooks/src/account/useMultipleUserTokenTransactionsQuery"

import { SpotTransaction } from "@shotgun/types/spot"
import handleApiResponse from "@shotgun/utils/api"

import { solanaApiBaseUrl } from "~/constants"

const useWalletTradesQuery = (walletAddresses: string[]) => {
  return useQueries({
    queries: walletAddresses.map((walletAddress) => ({
      queryKey: ["walletTrades", walletAddress],
      queryFn: async () => {
        const res = await fetch(`${solanaApiBaseUrl}/wallet/${walletAddress}/trades`)

        return handleApiResponse<SpotTradesResponse>(res)
      },
    })),
    combine: (results) => {
      const allTrades = [] as SpotTransaction[]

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
