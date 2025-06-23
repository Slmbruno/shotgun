import { useQueries, useQuery } from "@tanstack/react-query"

import { PortfolioSummary, PortfolioToken } from "@shotgun/types/portfolio"
import handleApiResponse from "@shotgun/utils/api"

type Response = {
  tokens: Record<string, PortfolioToken>
  summary: PortfolioSummary
}

const fetchPortfolio = async (baseUrl: string, wallet: string): Promise<Response> => {
  const url = new URL(`${baseUrl}/pnl/${wallet}`)

  const res = await fetch(url.toString())

  return handleApiResponse(res)
}

const useSpotPortfolioQuery = (baseUrl: string, wallet: string) => {
  return useQuery<Response>({
    queryKey: ["spot-portfolio", wallet],
    queryFn: () => fetchPortfolio(baseUrl, wallet),
    enabled: !!wallet,
  })
}

export const useBatchSpotPortfolioQuery = (baseUrl: string, wallets: string[]) => {
  return useQueries({
    queries: wallets.map((wallet) => ({
      queryKey: ["spot-portfolio", wallet],
      queryFn: () => fetchPortfolio(baseUrl, wallet),
    })),
    combine: (results) => {
      return {
        data: results.map((result) => result.data),
        pending: results.some((result) => result.isPending),
      }
    },
  })
}

export default useSpotPortfolioQuery
