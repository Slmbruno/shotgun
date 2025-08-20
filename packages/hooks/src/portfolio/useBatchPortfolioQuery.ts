import { useQuery } from "@tanstack/react-query"

import { WalletPortfolio } from "@shotgun/types/portfolio"
import handleApiResponse from "@shotgun/utils/api"

export const useBatchPortfolioQuery = (baseUrl: string, wallets: string[]) => {
  return useQuery<{ wallets: Record<string, WalletPortfolio> }>({
    queryKey: ["batch-spot-portfolio", wallets],
    queryFn: async () => {
      const url = new URL(`${baseUrl}/wallet/batch/pnl`)

      url.searchParams.append("skip_cache", "true")

      const res = await fetch(url.toString(), {
        headers: {
          "Content-Type": "application/json",
        },
        method: "POST",
        body: JSON.stringify(wallets),
      })

      return handleApiResponse(res)
    },
  })
}

export default useBatchPortfolioQuery
