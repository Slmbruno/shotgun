import { PortfolioToken } from "@shotgun/types/portfolio"
import { PulsarTokenData } from "@shotgun/types/pulsar"
import { SOL_ADDRESS, USDC_SOL_ADDRESS, USDT_ADDRESS, WSOL_ADDRESS } from "@shotgun/types/solana"

import { PortfolioHoldings } from "."

const isStablecoin = (tokenAddress: string) => {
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
