import { PortfolioToken } from "@shotgun/types/portfolio"
import { PulsarTokenData } from "@shotgun/types/pulsar"
import { SOL_ADDRESS, USDC_SOL_ADDRESS, USDT_ADDRESS, WSOL_ADDRESS } from "@shotgun/types/solana"

import { PortfolioHoldings } from "."

// Recursive function to split sell amount between wallets
export const splitSellAmountRecursive = (
  wallets: { wallet: string; amount: number }[],
  remainingAmount: number
): { wallet: string; amount: number; sellAmount: number }[] => {
  if (wallets.length === 0 || remainingAmount <= 0) return []

  // Try to split equally among all wallets
  const equalSplit = remainingAmount / wallets.length
  const allWalletsHaveEnoughBalance = wallets.every(({ amount }) => amount >= equalSplit)

  if (allWalletsHaveEnoughBalance) {
    return wallets.map(({ wallet, amount }) => ({ wallet, amount, sellAmount: equalSplit }))
  }

  // Find wallet with lowest balance
  const lowestBalanceWallet = wallets.reduce((min, { amount }) =>
    amount < min.amount ? { wallet: min.wallet, amount } : min
  )

  const cappedResult = [{ ...lowestBalanceWallet, sellAmount: lowestBalanceWallet.amount }]

  // Recursively split the remaining amount
  const remainingResults = splitSellAmountRecursive(
    wallets.filter((w) => w.wallet !== lowestBalanceWallet.wallet),
    remainingAmount - lowestBalanceWallet.amount
  )

  return [...cappedResult, ...remainingResults]
}

export const isStablecoin = (tokenAddress: string) => {
  return (
    tokenAddress === SOL_ADDRESS ||
    tokenAddress === USDC_SOL_ADDRESS ||
    tokenAddress === WSOL_ADDRESS ||
    tokenAddress === USDT_ADDRESS
  )
}

export function parsePortfolioData(
  walletAddress: string,
  tokenAddress: string,
  token: PortfolioToken | undefined,
  pulsarData: PulsarTokenData
): PortfolioHoldings | null {
  if (isStablecoin(tokenAddress)) return null

  if (!token) {
    return {
      wallet_address: walletAddress,
      token_address: tokenAddress,
      token: pulsarData.metadata!,
      price: pulsarData.price || 0,
      decimals: pulsarData.decimals || 0,
      balance: Number(pulsarData.balance),
      balanceValue: Number(pulsarData.balance) * (pulsarData.price || 0),
    }
  }

  return {
    ...token,
    wallet_address: walletAddress,
    token_address: tokenAddress,
    token: pulsarData.metadata!,
    price: pulsarData.price,
    decimals: pulsarData.decimals,
    balance: Number(pulsarData.balance),
    balanceValue: Number(pulsarData.balance) * (pulsarData.price || 0),
    avgBuy: token.total_invested / token.buy_transactions,
    avgSell: token.total_sold / token.sell_transactions,
  }
}
