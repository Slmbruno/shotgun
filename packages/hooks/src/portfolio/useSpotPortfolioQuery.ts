import { useQuery } from "@tanstack/react-query"

import { WalletPortfolio } from "@shotgun/types/portfolio"
import handleApiResponse from "@shotgun/utils/api"

const useSpotPortfolioQuery = (baseUrl: string, wallet: string, skipCache: boolean) => {
  return useQuery({
    queryKey: ["spot-portfolio", wallet],
    queryFn: async () => {
      const url = new URL(`${baseUrl}/wallet/${wallet}/pnl`)

      url.searchParams.append("skip_cache", skipCache ? "true" : "false")

      const res = await fetch(url.toString())

      return handleApiResponse<WalletPortfolio>(res)
    },
    enabled: !!wallet,
  })
}

export default useSpotPortfolioQuery
