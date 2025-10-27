import { useMemo } from "react"
import { parseAsString, useQueryState } from "nuqs"

import { Cell } from "~/components/tableCells"
import { Separator } from "~/components/ui"

import { cn } from "@shotgun/utils"
import { useAccountStore } from "@shotgun/zustand"

import useSpotTradingStore from "../useSpotTradingStore"
import { DEFAULT_TOKEN_ADDRESS } from "../utils"
import { useWalletBalancesStore } from "./useWalletBalancesStore"
import { useWalletDataClient } from "./useWalletData"

const UserStats = ({ instant }: { instant?: boolean }) => {
  // TODO: recheck this logic
  const [tokenAddress] = useQueryState(
    "token",
    parseAsString.withDefault(localStorage.getItem("spot-token-address") ?? DEFAULT_TOKEN_ADDRESS)
  )

  const activeWallets = useAccountStore((s) => s.activeWallets)
  const { isLoadingBalances } = useWalletDataClient()

  const portfolioData = useWalletBalancesStore((s) => s.portfolioData)
  const isPortfolioLoading = useWalletBalancesStore((s) => s.isPortfolioLoading)
  const realtimeTokenInfo = useSpotTradingStore((s) => s.realTimeTokenInfo)
  const walletBalances = useWalletBalancesStore((s) => s.balances)

  const walletStats = useMemo(() => {
    const stats = {
      bought: 0,
      sold: 0,
      holdings: 0,
      realizedPnL: 0,
      unrealizedPnL: 0,
      pnl: 0,
      roi: 0,
    }

    if (isPortfolioLoading || isLoadingBalances || !portfolioData) return stats

    const relevantData = Object.entries(portfolioData).filter(([walletAddress]) =>
      activeWallets.includes(walletAddress)
    )

    for (const walletEntry of relevantData) {
      const [walletAddress, balances] = walletEntry

      const tokenStats = balances.tokens[tokenAddress]

      if (tokenStats) {
        stats.bought += tokenStats.total_invested
        stats.sold += tokenStats.sold_usd
        stats.realizedPnL += tokenStats.realized
      }

      const walletBalance = walletBalances[walletAddress]?.[tokenAddress]

      if (walletBalance) {
        const currentPrice = realtimeTokenInfo?.pool.price || 0
        stats.holdings += Number(walletBalance.balance) * currentPrice
      }
    }

    stats.pnl = stats.holdings + stats.sold - stats.bought

    stats.unrealizedPnL = stats.pnl - stats.realizedPnL

    if (stats.bought > 0) {
      stats.roi = (stats.pnl / stats.bought) * 100
    }

    return stats
  }, [
    isPortfolioLoading,
    isLoadingBalances,
    portfolioData,
    activeWallets,
    tokenAddress,
    walletBalances,
    realtimeTokenInfo?.pool.price,
  ])

  if (instant) {
    return (
      <div className="flex w-full flex-shrink-0 gap-1 px-3 py-2 text-xs">
        <div className="flex flex-1 flex-col justify-center px-2 text-center">
          <Cell value={walletStats.bought} precision={3} />
        </div>

        <Separator orientation="vertical" className="h-4" />

        <div className="flex flex-1 flex-col justify-center px-2 text-center">
          <Cell value={walletStats.sold} precision={2} className="text-destructive" />
        </div>

        <Separator orientation="vertical" className="h-4" />

        <div className="flex flex-1 flex-col justify-center px-2 text-center">
          <Cell value={walletStats.holdings} colorCoded={false} precision={3} />
        </div>

        <Separator orientation="vertical" className="h-4" />

        <div className="flex flex-1 flex-col justify-center px-2 text-center whitespace-nowrap">
          <div className="flex items-center justify-center gap-1">
            <Cell value={walletStats.pnl} precision={3} />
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

  return (
    <div className="bg-card col-span-4 flex h-[78px] shrink-0 rounded-md border py-2">
      <div className="flex flex-1 flex-col justify-center px-2 text-center">
        <p className="text-foreground-tertiary">Bought</p>
        <Cell value={walletStats.bought} precision={3} />
      </div>
      <Separator orientation="vertical" />
      <div className="flex flex-1 flex-col justify-center px-2 text-center">
        <p className="text-foreground-tertiary">Sold</p>
        <Cell value={walletStats.sold} precision={2} className="text-destructive" />
      </div>
      <Separator orientation="vertical" />
      <div className="flex flex-1 flex-col justify-center px-2 text-center">
        <p className="text-foreground-tertiary">Holding</p>
        <Cell value={walletStats.holdings} colorCoded={false} precision={3} />
      </div>

      <Separator orientation="vertical" />

      <div className="flex flex-1 flex-col justify-center px-2 text-center whitespace-nowrap">
        <p className="text-foreground-tertiary">Total PnL</p>
        <div className="flex items-center justify-center gap-1">
          <Cell value={walletStats.pnl} precision={3} />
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
