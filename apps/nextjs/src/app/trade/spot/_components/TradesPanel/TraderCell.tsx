import React, { useMemo } from "react"
import { PiggyBank, Star, Trophy } from "lucide-react"

import { useGetAllFavoritesQuery } from "@shotgun/hooks/favorites"

import { Tooltip, TooltipContent, TooltipTrigger } from "~/components/ui/Tooltip"

import { TraderType } from "@shotgun/types"
import { cn } from "@shotgun/utils"
import { formatAddress } from "@shotgun/utils/format"
import { useAccountStore, useSettingsStore } from "@shotgun/zustand"

import useSpotTradingStore from "~/app/trade/spot/useSpotTradingStore"
import { apiBaseUrl } from "~/constants"

interface TraderCellProps {
  wallet: string
  kind: string
  className?: string
}

const TraderCell: React.FC<TraderCellProps> = ({ wallet, kind, className = "" }) => {
  const tokenInfo = useSpotTradingStore((s) => s.tokenInfo)
  const userWallets = useAccountStore((s) => s.activeWallets)
  const compactMode = useSettingsStore((s) => s.trading.compactMode)
  const topTraders = useSpotTradingStore((s) =>
    s.topTraders ? s.topTraders.map((t) => t.address) : undefined
  )
  const topHolders = useSpotTradingStore((s) =>
    s.topHolders ? s.topHolders.map((h) => h.address) : undefined
  )

  const { data: favorites } = useGetAllFavoritesQuery(apiBaseUrl, {
    type: TraderType.SPOT,
  })
  const isFavorite = useMemo(() => {
    if (!favorites || favorites.length === 0) return false
    return favorites.some(({ wallet: favWallet }) => favWallet === wallet)
  }, [favorites, wallet])

  const devAddress = tokenInfo?.metadata.dev_address
  const isDev = devAddress && wallet === devAddress
  const isUserWallet = userWallets.includes(wallet)
  const isTopTrader = topTraders?.includes(wallet)
  const isTopHolder = topHolders?.includes(wallet)

  if (isDev) {
    return (
      <div className={cn("flex items-center gap-1.5")}>
        {isFavorite && (
          <Tooltip>
            <TooltipTrigger>
              <Star className="size-3 stroke-white" />
            </TooltipTrigger>
            <TooltipContent>Favorited Trader</TooltipContent>
          </Tooltip>
        )}
        <span
          className={
            (compactMode ? "text-xs " : "") +
            (kind === "buy" ? "bg-positive rounded px-2" : "bg-destructive rounded px-2") +
            (className ? ` ${className}` : "")
          }
        >
          DEV
        </span>
      </div>
    )
  }
  if (isUserWallet) {
    return (
      <span
        className={
          (compactMode ? "text-xs " : "") + "font-bold" + (className ? ` ${className}` : "")
        }
      >
        YOU
      </span>
    )
  }
  return (
    <p
      className={
        "text-foreground-tertiary group-hover:text-foreground flex items-center gap-1.5 group-hover:underline " +
        (compactMode ? "text-xs" : "") +
        (className ? ` ${className}` : "")
      }
    >
      {isFavorite && (
        <Tooltip>
          <TooltipTrigger>
            <Star className="size-3 stroke-white" />
          </TooltipTrigger>
          <TooltipContent>Favorited Trader</TooltipContent>
        </Tooltip>
      )}
      {compactMode && isTopTrader && (
        <Tooltip>
          <TooltipTrigger>
            <Trophy className="size-3 stroke-white" />
          </TooltipTrigger>
          <TooltipContent>Top Trader</TooltipContent>
        </Tooltip>
      )}
      {compactMode && isTopHolder && (
        <Tooltip>
          <TooltipTrigger>
            <PiggyBank className="size-3 stroke-white" />
          </TooltipTrigger>
          <TooltipContent>Top Holder</TooltipContent>
        </Tooltip>
      )}
      {formatAddress(wallet, 1)}
    </p>
  )
}

export default TraderCell
