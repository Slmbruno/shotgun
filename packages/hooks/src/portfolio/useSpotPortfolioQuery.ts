import { useQuery } from "@tanstack/react-query"

import { PortfolioSummary, PortfolioToken } from "@shotgun/types/portfolio"
import handleApiResponse from "@shotgun/utils/api"

type Response = {
  tokens: Record<string, PortfolioToken>
  summary: PortfolioSummary
}

const useSpotPortfolioQuery = (baseUrl: string, wallet: string) => {
  return useQuery<Response>({
    queryKey: ["spot-portfolio", wallet],
    queryFn: async () => {
      const url = new URL(`${baseUrl}/pnl/${wallet}`)

      const res = await fetch(url.toString())

      return handleApiResponse(res)
    },
    enabled: !!wallet,
  })
}

export default useSpotPortfolioQuery
