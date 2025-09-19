import { useMemo } from "react"

import { WalletPortfolio } from "@shotgun/types/portfolio"

import usePortofolioDataQueries from "./usePortofolioDataQueries"

const EMPTY_PORTFOLIO: WalletPortfolio = {
  summary: {
    average_buy_amount: 0,
    loss_percentage: 0,
    neutral_percentage: 0,
    realized: 0,
    roi: 0,
    total: 0,
    total_invested: 0,
    total_losses: 0,
    total_tokens_traded: 0,
    total_wins: 0,
    unrealized: 0,
    unrealized_roi: 0,
    win_percentage: 0,
  },
  tokens: {},
}

export const useCombinedPortfolio = (
  selectedWallets: string[]
): { combined: WalletPortfolio; isLoading: boolean } => {
  const { data: portfolioQueries, pending } = usePortofolioDataQueries(selectedWallets)

  return useMemo(() => {
    if (pending || !portfolioQueries.length || !selectedWallets.length)
      return { combined: EMPTY_PORTFOLIO, isLoading: pending }

    // Use Set for O(1) wallet lookup instead of O(n) includes
    const selectedWalletsSet = new Set(selectedWallets)
    const selectedWalletsData = portfolioQueries.filter((portfolio) =>
      selectedWalletsSet.has(portfolio.wallet_address)
    )

    const combined: WalletPortfolio = {
      summary: { ...EMPTY_PORTFOLIO.summary },
      tokens: { ...EMPTY_PORTFOLIO.tokens },
    }

    for (const curr of selectedWalletsData) {
      combined.summary.total_invested += curr.summary.total_invested
      combined.summary.total += curr.summary.total
      combined.summary.realized += curr.summary.realized
      combined.summary.unrealized += curr.summary.unrealized
      combined.summary.total_wins += curr.summary.total_wins
      combined.summary.total_losses += curr.summary.total_losses
      combined.summary.total_tokens_traded += curr.summary.total_tokens_traded

      // For weighted calculations later
      combined.summary.loss_percentage += curr.summary.loss_percentage * curr.summary.total_losses
      combined.summary.neutral_percentage +=
        curr.summary.neutral_percentage * curr.summary.total_tokens_traded
      combined.summary.win_percentage += curr.summary.win_percentage * curr.summary.total_wins
      combined.summary.average_buy_amount +=
        curr.summary.average_buy_amount * curr.summary.total_tokens_traded

      // Merge tokens efficiently
      Object.assign(combined.tokens, curr.tokens)
    }

    // Calculate weighted averages and proper ROI
    const { total_losses, total_wins, total_tokens_traded, total_invested } = combined.summary

    if (total_losses > 0) {
      combined.summary.loss_percentage /= total_losses
    }

    if (total_wins > 0) {
      combined.summary.win_percentage /= total_wins
    }

    if (total_tokens_traded > 0) {
      combined.summary.neutral_percentage /= total_tokens_traded
      combined.summary.average_buy_amount /= total_tokens_traded
    }

    // Calculate ROI values in one block to avoid duplicate checks
    if (total_invested > 0) {
      // total = realized + unrealized (represents total PnL)
      combined.summary.roi = (combined.summary.realized / total_invested) * 100
      combined.summary.unrealized_roi = (combined.summary.unrealized / total_invested) * 100
    }

    return { combined, isLoading: false }
  }, [pending, portfolioQueries, selectedWallets])
}
