import { useMemo } from "react"

import { PortfolioTokenConverted } from "../_components/SpotPortfolio"
import { useWalletBalancesStore } from "~/app/trade/spot/_components/useWalletBalancesStore"
import { PortfolioHoldings } from "~/app/trade/spot/_components/YourHoldingsTable"
import { isStablecoin } from "~/app/trade/spot/_components/YourHoldingsTable/utils"

import { PortfolioToken } from "@shotgun/types/portfolio"
import { PulsarTokenData } from "@shotgun/types/pulsar"

export type AggregatedSpotWalletData = {
  data: {
    hasHoldings: boolean
    tokenHoldings: PortfolioHoldings[]
    allTokens: PortfolioTokenConverted[]
  } | null
  isLoading: boolean
  isReady: boolean
}

const useAggregatedPortfolioData = (addresses: string[]): AggregatedSpotWalletData => {
  const walletBalances = useWalletBalancesStore((s) => s.balances)
  const portfolioData = useWalletBalancesStore((s) => s.portfolioData)
  const isLoadingWalletBalances = useWalletBalancesStore((s) => s.isInitializing)

  const processedData = useMemo<AggregatedSpotWalletData["data"]>(() => {
    if (!portfolioData) return null

    // Pre-filter addresses for better performance
    const addressSet = new Set(addresses)
    const tokenMap = new Map<string, PortfolioTokenConverted>()
    const holdingsMap = new Map<string, PortfolioHoldings>()

    // Single iteration through portfolio data
    for (const [walletAddress, walletPortfolioData] of Object.entries(portfolioData)) {
      if (!addressSet.has(walletAddress)) continue

      const walletBalancesData = walletBalances[walletAddress]

      if (!walletBalancesData) continue

      const walletPortfolioDataEntries = Object.entries(walletPortfolioData.tokens)

      // Process portfolio tokens
      for (const [tokenAddress, token] of walletPortfolioDataEntries) {
        const balanceData = walletBalancesData[tokenAddress]

        const mappedToken = mapPortfolioTokenWithBalanceData(
          token,
          balanceData,
          walletAddress,
          tokenAddress
        )

        // Aggregate tokens
        const existingToken = tokenMap.get(tokenAddress)

        tokenMap.set(
          tokenAddress,
          existingToken ? combineTokens(existingToken, mappedToken) : mappedToken
        )
      }

      // Process wallet balances for holdings
      for (const [tokenAddress, balanceData] of Object.entries(walletBalancesData)) {
        const portfolioToken = walletPortfolioData.tokens[tokenAddress]

        const mappedHolding = mapPortfolioHoldings(
          portfolioToken,
          balanceData,
          walletAddress,
          tokenAddress
        )

        const existingHolding = holdingsMap.get(tokenAddress)

        if (existingHolding) {
          // Check if both holdings have portfolio data
          const hasPortfolioData =
            "buy_transactions" in existingHolding && "buy_transactions" in mappedHolding

          if (hasPortfolioData) {
            holdingsMap.set(tokenAddress, combineTokens(existingHolding, mappedHolding))
          } else {
            // Fast path for simple holdings aggregation
            holdingsMap.set(tokenAddress, {
              ...existingHolding,
              balance: existingHolding.balance + mappedHolding.balance,
              balanceValue: existingHolding.balanceValue + mappedHolding.balanceValue,
              wallet_address: combineWalletAddresses(
                existingHolding.wallet_address,
                mappedHolding.wallet_address
              ),
            })
          }
        } else {
          holdingsMap.set(tokenAddress, mappedHolding)
        }
      }
    }

    const allTokens = Array.from(tokenMap.values())

    // Filter and sort in single pass
    const tokenHoldings = Array.from(holdingsMap.values())
      .filter((t) => t.balanceValue > 0 && !isStablecoin(t.token_address))
      .sort((a, b) => b.balanceValue - a.balanceValue)

    const hasHoldings =
      tokenHoldings.length > 0 &&
      !(tokenHoldings.length === 1 && tokenHoldings[0]?.balanceValue === 0)

    return { hasHoldings, tokenHoldings, allTokens }
  }, [addresses, portfolioData, walletBalances])

  return {
    data: processedData,
    isLoading: isLoadingWalletBalances,
    isReady: !isLoadingWalletBalances && !!walletBalances,
  }
}

export default useAggregatedPortfolioData

/**
 * Helper function to combine wallet addresses, ensuring we always get a string[]
 */
function combineWalletAddresses(
  existing: string | string[],
  newAddress: string | string[]
): string[] {
  const existingArray = Array.isArray(existing) ? existing : [existing]
  const newArray = Array.isArray(newAddress) ? newAddress : [newAddress]
  return [...existingArray, ...newArray]
}

function mapPortfolioTokenWithBalanceData(
  token: PortfolioToken,
  balanceData: PulsarTokenData | undefined,
  walletAddress: string,
  tokenAddress: string
): PortfolioTokenConverted {
  const balance = balanceData ? Number(balanceData.balance) : 0
  const price = balanceData?.price || 0
  const avgBuy = token.buy_transactions > 0 ? token.total_invested / token.buy_transactions : 0
  const avgSell = token.sell_transactions > 0 ? token.total_sold / token.sell_transactions : 0

  return {
    ...token,
    wallet_address: walletAddress,
    token_address: tokenAddress,
    token: balanceData?.metadata,
    price: balanceData?.price ?? null,
    decimals: balanceData?.decimals ?? token.decimals,
    balance,
    balanceValue: balance * price,
    avgBuy,
    avgSell,
  }
}

function mapPortfolioHoldings(
  portfolioToken: PortfolioToken | undefined,
  balanceData: PulsarTokenData,
  walletAddress: string,
  tokenAddress: string
): PortfolioHoldings {
  const balance = Number(balanceData.balance)
  const price = balanceData.price || 0
  const balanceValue = balance * price

  if (portfolioToken) {
    const avgBuy =
      portfolioToken.buy_transactions > 0
        ? portfolioToken.total_invested / portfolioToken.buy_transactions
        : 0
    const avgSell =
      portfolioToken.sell_transactions > 0
        ? portfolioToken.total_sold / portfolioToken.sell_transactions
        : 0

    return {
      ...portfolioToken,
      wallet_address: walletAddress,
      token_address: tokenAddress,
      token: balanceData.metadata!,
      price: balanceData.price,
      decimals: balanceData.decimals,
      balance,
      balanceValue,
      avgBuy,
      avgSell,
    }
  }

  return {
    wallet_address: walletAddress,
    token_address: tokenAddress,
    token: balanceData.metadata!,
    price,
    decimals: balanceData.decimals || 0,
    balance,
    balanceValue,
    buy_transactions: 0,
    sell_transactions: 0,
    total_invested: 0,
    total_sold: 0,
    realized: 0,
    unrealized: 0,
    avgBuy: 0,
    avgSell: 0,
  }
}

/**
 * Combines two token holdings/portfolio entries, aggregating balances, transactions,
 * and recalculating weighted averages for ROI and cost basis.
 */
function combineTokens(existingToken: PortfolioTokenConverted, newToken: PortfolioTokenConverted) {
  // Pre-calculate sums to avoid repeated calculations
  const totalBalance = existingToken.balance + newToken.balance
  const totalBuyTransactions = existingToken.buy_transactions + newToken.buy_transactions
  const totalSellTransactions = existingToken.sell_transactions + newToken.sell_transactions
  const totalInvested = existingToken.total_invested + newToken.total_invested
  const totalSold = existingToken.total_sold + newToken.total_sold
  const totalRealized = existingToken.realized + newToken.realized
  const totalUnrealized = existingToken.unrealized + newToken.unrealized

  // Calculate cost basis once
  const existingCostBasis =
    "cost_basis" in existingToken && existingToken.cost_basis
      ? existingToken.cost_basis * existingToken.balance
      : 0
  const newCostBasis =
    "cost_basis" in newToken && newToken.cost_basis ? newToken.cost_basis * newToken.balance : 0
  const totalCostBasis = existingCostBasis + newCostBasis

  const combinedToken: PortfolioTokenConverted = {
    ...existingToken,
    // Balances and values
    balance: totalBalance,
    balanceValue: existingToken.balanceValue + newToken.balanceValue,

    // Transaction data
    buy_transactions: totalBuyTransactions,
    sell_transactions: totalSellTransactions,
    total_transactions: existingToken.total_transactions + newToken.total_transactions,
    total_invested: totalInvested,
    total_sold: totalSold,

    // Token amounts
    sold: existingToken.sold + newToken.sold,
    held: existingToken.held + newToken.held,
    holding: existingToken.holding + newToken.holding,

    // USD values
    sold_usd: existingToken.sold_usd + newToken.sold_usd,
    current_value: existingToken.current_value + newToken.current_value,
    total: existingToken.total + newToken.total,

    // PnL
    realized: totalRealized,
    unrealized: totalUnrealized,

    // Time fields
    first_buy_time: Math.min(
      existingToken.first_buy_time || Infinity,
      newToken.first_buy_time || Infinity
    ),
    last_buy_time: Math.max(existingToken.last_buy_time || 0, newToken.last_buy_time || 0),
    last_sell_time: Math.max(existingToken.last_sell_time || 0, newToken.last_sell_time || 0),
    last_trade_time: Math.max(existingToken.last_trade_time || 0, newToken.last_trade_time || 0),

    // Metadata
    token: existingToken.token || newToken.token,
    price: existingToken.price || newToken.price,
    decimals: existingToken.decimals || newToken.decimals,
    wallet_address: combineWalletAddresses(existingToken.wallet_address, newToken.wallet_address),

    // Calculated averages
    avgBuy: totalBuyTransactions > 0 ? totalInvested / totalBuyTransactions : 0,
    avgSell: totalSellTransactions > 0 ? totalSold / totalSellTransactions : 0,
    average_buy_amount: totalBuyTransactions > 0 ? totalInvested / totalBuyTransactions : 0,
  }

  // ROI calculations (only if fields exist)
  if (totalCostBasis > 0 && "unrealized_roi" in combinedToken) {
    combinedToken.unrealized_roi = (totalUnrealized / totalCostBasis) * 100
  }

  if (totalInvested > 0 && "roi" in combinedToken) {
    combinedToken.roi = ((totalRealized + totalUnrealized) / totalInvested) * 100
  }

  // Cost basis calculation
  if ("cost_basis" in combinedToken) {
    combinedToken.cost_basis = totalBalance > 0 ? totalCostBasis / totalBalance : 0
  }

  return combinedToken
}
