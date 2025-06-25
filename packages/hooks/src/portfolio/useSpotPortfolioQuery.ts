import { useQuery } from "@tanstack/react-query"

import { WalletPortfolio } from "@shotgun/types/portfolio"
import handleApiResponse from "@shotgun/utils/api"

const useSpotPortfolioQuery = (baseUrl: string, wallet: string) => {
  return useQuery<WalletPortfolio>({
    queryKey: ["spot-portfolio", wallet],
    queryFn: async () => {
      const url = new URL(`${baseUrl}/wallet/${wallet}/pnl`)

      const res = await fetch(url.toString())

      return handleApiResponse(res)
    },
    enabled: !!wallet,
  })
}

export default useSpotPortfolioQuery
