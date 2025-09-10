import { useMemo } from "react"

import { useCashbackBreakdownQuery } from "@shotgun/hooks"

import { lamportsToSol } from "@shotgun/utils/format"

import { apiBaseUrl } from "~/constants"

const useCashbackData = () => {
  const cashbackQuery = useCashbackBreakdownQuery(apiBaseUrl)

  return useMemo(() => {
    if (cashbackQuery.isLoading || !cashbackQuery.data) {
      return {
        tierVolumeProgressPercentage: "0%",
        totalCashbackRate: 0,
        solTraded: 0,
        solNeededForNextTier: 0,
        totalNextTierCashbackRate: 0,
        unclaimedSol: 0,
        claimedSol: 0,
      }
    }

    const progression = cashbackQuery.data.progression
    const cashback_rate = cashbackQuery.data.cashback_rate
    const summary = cashbackQuery.data.summary

    const current = progression.current_volume
    const needed = progression.volume_needed_for_next_tier

    let tierVolumeProgressPercentage = "100%"

    if (!progression.is_max_tier) {
      const denom = current + needed
      tierVolumeProgressPercentage = denom === 0 ? "100%" : `${(current / denom) * 100}%`
    }

    const totalCashbackRate =
      cashback_rate.early_deposit + cashback_rate.affiliate + cashback_rate.tier

    const totalNextTierCashbackRate =
      cashback_rate.early_deposit + cashback_rate.affiliate + progression.next_tier_rate

    return {
      tierVolumeProgressPercentage,
      totalCashbackRate,
      solTraded: lamportsToSol(current),
      solNeededForNextTier: lamportsToSol(needed),
      totalNextTierCashbackRate,
      unclaimedSol: lamportsToSol(summary.unclaimed),
      claimedSol: lamportsToSol(summary.claimed),
    }
  }, [cashbackQuery.isLoading, cashbackQuery.data])
}

export default useCashbackData
