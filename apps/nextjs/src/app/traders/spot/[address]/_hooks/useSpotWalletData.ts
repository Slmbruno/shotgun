import { useMemo } from "react"

import { useGetWalletBalancesQuery } from "@shotgun/hooks/spot"
import usePortofolioData from "~/app/portfolio/_hooks/usePortofolioDataQueries"

import { PortfolioTokenConverted } from "~/app/portfolio/_components/SpotPortfolio"
import { PortfolioHoldings } from "~/app/trade/spot/_components/YourHoldingsTable"

import { SOL_ADDRESS } from "@shotgun/types/solana"

import { solanaApiBaseUrl } from "~/constants"

export type SpotWalletData = {
  data: {
    hasHoldings: boolean
    tokenHoldings: PortfolioHoldings[]
    allTokens: PortfolioTokenConverted[]
  } | null
  isLoading: boolean
  isReady: boolean
}

const useSpotWalletData = (addresses: string[]): SpotWalletData | null => {
  const portfolioQueries = usePortofolioData(addresses)

  const { data: walletBalances, pending: isLoadingWalletBalances } = useGetWalletBalancesQuery(
    solanaApiBaseUrl,
    { addresses }
  )

  const processedData = useMemo<SpotWalletData["data"]>(() => {
    if (!portfolioQueries.data.length) return null

    const allTokens: PortfolioTokenConverted[] = portfolioQueries.data.reduce(
      (acc, portfolioData) => {
        const tokensForWallet = Object.entries(portfolioData.tokens).reduce(
          (acc, [tokenAddress, token]) => {
            const pulsarData = walletBalances[portfolioData.wallet_address]?.[tokenAddress]

            //todo: duplicated logic
            const mappedToken: PortfolioTokenConverted = pulsarData
              ? {
                  ...token,
                  wallet_address: portfolioData.wallet_address,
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
                  wallet_address: portfolioData.wallet_address,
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
          },
          [] as PortfolioTokenConverted[]
        )

        return [...acc, ...tokensForWallet]
      },
      [] as PortfolioTokenConverted[]
    )

    // const tokensWithHoldings = allTokens.filter((t) => t.balanceValue && t.balanceValue > 0)

    const tokenHoldings: PortfolioHoldings[] = []

    portfolioQueries.data.forEach((portfolioData) => {
      Object.entries(walletBalances[portfolioData.wallet_address] ?? {}).forEach(
        ([tokenAddress, pulsarData]) => {
          const token = portfolioData.tokens[tokenAddress]

          if (!token) {
            tokenHoldings.push({
              wallet_address: portfolioData.wallet_address,
              token_address: tokenAddress,
              token: pulsarData.metadata!,
              price: pulsarData.price || 0,
              decimals: pulsarData.decimals || 0,
              balance: Number(pulsarData.balance),
              balanceValue: Number(pulsarData.balance) * (pulsarData.price || 0),
            })

            return
          }
          tokenHoldings.push({
            ...token,
            wallet_address: portfolioData.wallet_address,
            token_address: tokenAddress,
            token: pulsarData.metadata!,
            price: pulsarData.price,
            decimals: pulsarData.decimals,
            balance: Number(pulsarData.balance),
            balanceValue: Number(pulsarData.balance) * (pulsarData.price || 0),
            avgBuy: token.total_invested / token.buy_transactions,
            avgSell: token.total_sold / token.sell_transactions,
          })
        }
      )
    })

    const userWithoutHoldings =
      tokenHoldings.length === 1 &&
      tokenHoldings[0]?.token_address === SOL_ADDRESS &&
      tokenHoldings[0].balanceValue === 0

    return {
      hasHoldings: !userWithoutHoldings,
      tokenHoldings: tokenHoldings
        .filter((t) => t.balanceValue > 0)
        .sort((a, b) => b.balanceValue - a.balanceValue),
      allTokens,
    }
  }, [portfolioQueries.data, walletBalances])

  return {
    data: processedData,
    isLoading: portfolioQueries.pending || isLoadingWalletBalances,
    isReady: !portfolioQueries.pending && !isLoadingWalletBalances && !!walletBalances,
  }
}

export default useSpotWalletData
