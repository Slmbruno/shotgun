import { useMemo } from "react"

import { useSpotPortfolioQuery } from "@shotgun/hooks/portfolio"
import { useGetWalletBalancesQuery } from "@shotgun/hooks/spot"

import { PortfolioTokenConverted } from "~/app/portfolio/_components/SpotPortfolio"
import useWalletDataClient from "~/app/trade/spot/_components/useWalletData"
import { PortfolioHoldings } from "~/app/trade/spot/_components/YourHoldingsTable"

import { SOL_ADDRESS, USDC_SOL_ADDRESS, WSOL_ADDRESS } from "@shotgun/types/solana"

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

    // const tokensWithHoldings = allTokens.filter((t) => t.balanceValue && t.balanceValue > 0)

    const tokenHoldings: PortfolioHoldings[] = []

    Object.entries(walletBalances[address] ?? {}).forEach(([tokenAddress, pulsarData]) => {
      if (
        tokenAddress === SOL_ADDRESS ||
        tokenAddress === USDC_SOL_ADDRESS ||
        tokenAddress === WSOL_ADDRESS
      )
        return

      const token = portfolioData.tokens[tokenAddress]

      if (!token) {
        tokenHoldings.push({
          wallet_address: address,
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
        wallet_address: address,
        token_address: tokenAddress,
        token: pulsarData.metadata!,
        price: pulsarData.price,
        decimals: pulsarData.decimals,
        balance: Number(pulsarData.balance),
        balanceValue: Number(pulsarData.balance) * (pulsarData.price || 0),
        avgBuy: token.total_invested / token.buy_transactions,
        avgSell: token.total_sold / token.sell_transactions,
      })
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
