import { useQueries } from "@tanstack/react-query"

import { WalletPortfolio } from "@shotgun/types/portfolio"
import handleApiResponse from "@shotgun/utils/api"

import { solanaApiBaseUrl } from "~/constants"

type WalletPortfolioWithAddress = WalletPortfolio & {
  wallet_address: string
}

const usePortofolioDataQueries = (addresses: string[]) => {
  return useQueries({
    queries: addresses.map((address) => ({
      queryKey: ["spot-portfolio", address],
      queryFn: async () => {
        const url = new URL(`${solanaApiBaseUrl}/wallet/${address}/pnl`)

        const res = await fetch(url.toString())

        const portfolio = await handleApiResponse<WalletPortfolio>(res)

        return { ...portfolio, wallet_address: address } as WalletPortfolioWithAddress
      },
    })),
    combine: (results): { data: WalletPortfolioWithAddress[]; pending: boolean } => {
      const portfolios = results.reduce((acc, result) => {
        if (result.data) {
          acc.push(result.data)
        }

        return acc
      }, [] as WalletPortfolioWithAddress[])

      return { data: portfolios, pending: results.some((result) => result.isPending) }
    },
  })
}

export default usePortofolioDataQueries
