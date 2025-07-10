import { useMemo } from "react"

import { useSpotPortfolioQuery } from "@shotgun/hooks/portfolio"
import { useGetSolanaWalletTokenBalancesQuery } from "@shotgun/hooks/pulsar"

import { PortfolioTokenConverted } from "~/app/portfolio/spot/page"
import { solanaApiBaseUrl } from "~/constants"
import { env } from "~/env"

export type SpotWalletData = {
  data: {
    tokensWithHoldings: PortfolioTokenConverted[]
    allTokens: PortfolioTokenConverted[]
  } | null
  isLoading: boolean
  isReady: boolean
}

const useSpotWalletData = (address: string): SpotWalletData | null => {
  const { data: portfolioData, isLoading: isLoadingPortfolio } = useSpotPortfolioQuery(
    solanaApiBaseUrl,
    address
  )

  const { data: walletBalances, isLoading: isLoadingWalletBalances } =
    useGetSolanaWalletTokenBalancesQuery(env.NEXT_PUBLIC_PULSAR_API_URL, {
      address,
      authToken: env.NEXT_PUBLIC_DEV_ENV ? env.NEXT_PUBLIC_PULSAR_AUTH_TOKEN! : null,
    })

  const processedData = useMemo(() => {
    if (!portfolioData?.tokens || !walletBalances) {
      return null
    }

    const allTokens = Object.entries(portfolioData.tokens).reduce((acc, [tokenAddress, token]) => {
      const pulsarData = walletBalances[tokenAddress]

      if (tokenAddress === "9BB6NFEcjBCtnNLFko2FqVQBq8HHM13kCyYcdQbgpump") {
        console.log("Fartcoin", pulsarData)
      }
      if (tokenAddress === "HeLp6NuQkmYB4pYWo2zYs22mESHXPQYzXbB8n4V98jwC") {
        console.log("AI16z", pulsarData)
      }
      //todo: duplicated logic
      const mappedToken: PortfolioTokenConverted = pulsarData
        ? {
            ...token,
            wallet_address: address,
            token_address: tokenAddress,
            token: pulsarData.metadata,
            price: pulsarData.price,
            decimals: pulsarData.decimals,
            balance: Number(pulsarData.balance),
            balanceValue: Number(pulsarData.balance) * (pulsarData.price || 0),
            avgBuy: token.total_invested / token.buy_transactions,
            avgSell: token.total_sold / token.sell_transactions,
          }
        : {
            ...token,
            wallet_address: address,
            token_address: tokenAddress,
            token: undefined,
            price: null,
            balance: 0,
            decimals: token.decimals,
            balanceValue: 0,
            avgBuy: token.total_invested / token.buy_transactions,
            avgSell: token.total_sold / token.sell_transactions,
          }

      return [...acc, mappedToken]
    }, [] as PortfolioTokenConverted[])

    const tokensWithHoldings = allTokens.filter((t) => t.balanceValue && t.balanceValue > 0)

    console.log("allTokens", allTokens)
    return { tokensWithHoldings, allTokens }
  }, [address, portfolioData?.tokens, walletBalances])

  return {
    data: processedData,
    isLoading: isLoadingPortfolio || isLoadingWalletBalances,
    isReady:
      !isLoadingPortfolio &&
      !isLoadingWalletBalances &&
      !!portfolioData?.tokens &&
      !!walletBalances,
  }
}

export default useSpotWalletData
