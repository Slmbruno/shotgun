import React, { useMemo } from "react"
import { PiggyBank, Star, Trophy, UserCircle } from "lucide-react"

import { useKolsDataQuery } from "@shotgun/hooks"
import { useGetAllFavoritesQuery } from "@shotgun/hooks/favorites"

import TraderName from "~/components/TraderName"
import { Image } from "~/components/ui"
import CopyButton from "~/components/ui/CopyButton"
import { Tooltip, TooltipContent, TooltipTrigger } from "~/components/ui/Tooltip"

import { TraderType } from "@shotgun/types"
import { cn } from "@shotgun/utils"
import { useSettingsStore } from "@shotgun/zustand"

import useSpotTradingStore from "~/app/trade/spot/useSpotTradingStore"
import { apiBaseUrl } from "~/constants"
import useWalletDataClient from "../useWalletData"

interface TraderCellProps {
  wallet: string
  kind: string
  className?: string
}

const TraderCell: React.FC<TraderCellProps> = ({ wallet, kind, className = "" }) => {
  const tokenInfo = useSpotTradingStore((s) => s.tokenInfo)

  const { spotWallets } = useWalletDataClient()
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

  const { kols } = useKolsDataQuery(apiBaseUrl)

  const favorite = useMemo(() => {
    if (!favorites || favorites.length === 0) return false

    return favorites.find(({ wallet: favWallet }) => favWallet === wallet)
  }, [favorites, wallet])

  const devAddress = tokenInfo?.metadata.dev_address
  const isDev = devAddress && wallet === devAddress
  const isUserWallet = spotWallets.some((w) => w.address === wallet)
  const isTopTrader = topTraders?.includes(wallet)
  const isTopHolder = topHolders?.includes(wallet)

  if (isDev) {
    return (
      <div className={cn("flex items-center gap-1.5 truncate")}>
        {favorite && (
          <Tooltip>
            <TooltipTrigger>
              <Star className="size-3 stroke-white" />
            </TooltipTrigger>
            <TooltipContent>Favorite Trader</TooltipContent>
          </Tooltip>
        )}

        <span
          className={cn(
            kind === "buy" ? "bg-positive rounded px-2" : "bg-destructive rounded px-2",
            { "text-xs": compactMode },
            className
          )}
        >
          DEV
        </span>

        <CopyButton text={wallet} size={12} />
      </div>
    )
  }

  if (isUserWallet) {
    return (
      <span
        className={cn(
          "text-primary-yellow flex items-center gap-1 truncate",
          { "text-xs": compactMode },
          className
        )}
      >
        <UserCircle className="size-3" /> YOU
      </span>
    )
  }

  return (
    <div
      className={cn(
        "group-hover:text-foreground flex items-center gap-1.5 truncate group-hover:underline",
        favorite ? "text-primary-yellow" : "text-foreground-tertiary",
        { "text-xs": compactMode },
        className
      )}
    >
      {kols[wallet] ? (
        <Image
          src={kols[wallet].avatar}
          alt={kols[wallet].name}
          width={16}
          height={16}
          className="rounded-full"
        />
      ) : favorite ? (
        <span className="text-foreground-tertiary">{favorite.extra.emoji}</span>
      ) : (
        <></>
      )}

      <TraderName address={wallet} type={TraderType.SPOT} cap={1} />

      <CopyButton text={wallet} size={12} />

      {compactMode && (
        <>
          {isTopTrader && (
            <Tooltip>
              <TooltipTrigger>
                <Trophy className="size-3 stroke-[#73E4F5]" />
              </TooltipTrigger>
              <TooltipContent>Top Trader</TooltipContent>
            </Tooltip>
          )}

          {isTopHolder && (
            <Tooltip>
              <TooltipTrigger>
                <PiggyBank className="size-3 stroke-[#BF5FEF]" />
              </TooltipTrigger>
              <TooltipContent>Top Holder</TooltipContent>
            </Tooltip>
          )}
        </>
      )}
    </div>
  )
}

export default TraderCell
