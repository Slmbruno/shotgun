import { useEffect, useMemo } from "react"

import { Cell } from "~/components/tableCells"
import { Separator } from "~/components/ui"

import { cn } from "@shotgun/utils"
import { useAccountStore } from "@shotgun/zustand"

import useSpotTradingStore from "../useSpotTradingStore"
import { useWalletDataClient } from "./useWalletData"

const UserStats = ({ tokenAddress }: { tokenAddress: string }) => {
  const activeWallets = useAccountStore((s) => s.activeWallets)
  const { walletBalances, isLoadingBalances } = useWalletDataClient()

  const fetchPortfolioData = useSpotTradingStore((s) => s.actions.fetchPortfolioData)
  const portfolioData = useSpotTradingStore((s) => s.portfolioData)
  const isPortfolioLoading = useSpotTradingStore((s) => s.isPortfolioLoading)

  useEffect(() => {
    void fetchPortfolioData(activeWallets)
  }, [])

  const walletStats = useMemo(() => {
    const stats = { bought: 0, sold: 0, holdings: 0, pnl: 0, roi: 0 }

    if (isPortfolioLoading || isLoadingBalances || !portfolioData) return stats

    Object.entries(portfolioData).forEach(([walletAddress, balances]) => {
      const tokenStats = balances.tokens[tokenAddress]

      if (tokenStats) {
        stats.bought += tokenStats.total_invested
        stats.sold += tokenStats.sold_usd
        stats.pnl += tokenStats.realized
      }

      const pulsarData = walletBalances?.[walletAddress]?.[tokenAddress]

      if (pulsarData) {
        const balanceUsd = Number(pulsarData.balance) * (pulsarData.price || 0)
        stats.holdings += balanceUsd
      }

      stats.roi = (stats.pnl / stats.bought) * 100
    })

    console.log("[STATS]: ", stats)
    return stats
  }, [isLoadingBalances, isPortfolioLoading, portfolioData, tokenAddress, walletBalances])

  return (
    <div className="bg-card col-span-4 flex h-[75px] shrink-0 rounded-md border py-2">
      <div className="flex flex-1 flex-col justify-center px-2 text-center">
        <p className="text-foreground-tertiary">Bought</p>
        <Cell value={walletStats.bought} precision={2} />
      </div>

      <Separator orientation="vertical" />

      <div className="flex flex-1 flex-col justify-center px-2 text-center">
        <p className="text-foreground-tertiary">Holdings</p>
        <Cell value={walletStats.holdings} colorCoded={false} precision={2} />
      </div>

      <Separator orientation="vertical" />

      <div className="flex flex-1 flex-col justify-center px-2 text-center">
        <p className="text-foreground-tertiary">Sold</p>
        <Cell value={walletStats.sold} precision={2} />
      </div>

      <Separator orientation="vertical" />

      <div className="flex flex-1 flex-col justify-center px-2 text-center whitespace-nowrap">
        <p className="text-foreground-tertiary">PnL</p>
        <div className="flex items-center justify-center gap-1">
          <Cell value={walletStats.pnl} precision={2} />
          <span
            className={cn("text-foreground-tertiary text-xs", {
              "text-primary-green": walletStats.pnl > 0,
              "text-primary-red": walletStats.pnl < 0,
            })}
          >
            (<Cell value={walletStats.roi} percentage />)
          </span>
        </div>
      </div>
    </div>
  )
}

export default UserStats
