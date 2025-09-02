import { useMemo } from "react"

import { useSpotPortfolioQuery } from "@shotgun/hooks/portfolio"
import { useGetWalletBalancesQuery } from "@shotgun/hooks/spot"

import { PortfolioTokenConverted } from "~/app/portfolio/_components/SpotPortfolio"
import useWalletDataClient from "~/app/trade/spot/_components/useWalletData"
import { PortfolioHoldings } from "~/app/trade/spot/_components/YourHoldingsTable"
import { parsePortfolioData } from "~/app/trade/spot/_components/YourHoldingsTable/utils"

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

const useSpotWalletData = (address: string): SpotWalletData | null => {
  const { spotWallets } = useWalletDataClient()

  const { data: portfolioData, isLoading: isLoadingPortfolio } = useSpotPortfolioQuery(
    solanaApiBaseUrl,
    address,
    spotWallets?.some((w) => w.address === address) ?? false
  )

  const { data: walletBalances, pending: isLoadingWalletBalances } = useGetWalletBalancesQuery(
    solanaApiBaseUrl,
    { addresses: [address] }
  )

  const processedData = useMemo<SpotWalletData["data"]>(() => {
    if (!portfolioData?.tokens) {
      return null
    }

    const allTokens = Object.entries(portfolioData.tokens).reduce((acc, [tokenAddress, token]) => {
      const pulsarData = walletBalances[address]?.[tokenAddress]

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
        : ({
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
          } satisfies PortfolioTokenConverted)

      return [...acc, mappedToken]
    }, [] as PortfolioTokenConverted[])

    const tokenHoldings: PortfolioHoldings[] = []
    const tokenBalances = walletBalances[address] ?? {}

    const tokenPortfolioData = portfolioData.tokens

    Object.entries(tokenBalances).forEach(([tokenAddress, pulsarData]) => {
      const token = parsePortfolioData(
        address,
        tokenAddress,
        tokenPortfolioData[tokenAddress],
        pulsarData
      )

      if (!token) return

      tokenHoldings.push(token)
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
  }, [address, portfolioData, walletBalances])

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
