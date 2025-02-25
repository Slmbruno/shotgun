import React from "react"
import { useRouter } from "next/navigation"

import { useCurrencyFormatter } from "~/hooks"

import FavoritesButton from "~/app/(traders)/favorites/_components/FavoritesButton"
import { Separator, Skeleton } from "~/components/ui"

import { TraderStats } from "@shotgun/types"
import { cn, getEllapsedTime, getTimeDifference } from "@shotgun/utils"
import { formatAddress, formatAmount, formatPercentage } from "@shotgun/utils/format"
import { useAccountStore } from "@shotgun/zustand"

import { copyClipboard } from "~/utils"
import UserAvatar from "./UserAvatar"

export const SkeletonTraderCard = () => (
  <div className="flex-1 rounded-lg border border-[#171821]">
    <div className="flex justify-between bg-[#171821] px-3 py-2">
      <div className="flex gap-2">
        <Skeleton className="size-5 rounded-full" />

        <Skeleton className="h-5 w-20" />
      </div>

      <Skeleton className="h-5 w-20" />
    </div>

    <div className="flex gap-3 p-3">
      <div className="flex flex-1 flex-col gap-0.5">
        <p className="text-text-secondary">PnL</p>
        <Skeleton className="h-5" />
      </div>

      <div className="flex flex-1 flex-col gap-0.5">
        <p className="text-text-secondary">ROI</p>

        <Skeleton className="h-5" />
      </div>

      <div className="flex flex-1 flex-col gap-0.5">
        <p className="text-text-secondary">TRADES</p>
        <Skeleton className="h-5" />
      </div>

      <div className="flex flex-1 flex-col gap-0.5">
        <p className="text-text-secondary">WIN RATE</p>
        <Skeleton className="h-5" />
      </div>
    </div>
  </div>
)

type Props = {
  data: TraderStats
}
const TraderCard = ({ data }: Props) => {
  const { formatCurrency } = useCurrencyFormatter()

  const router = useRouter()

  const lastSeenTraders = useAccountStore((s) => s.lastSeenTraders)
  const { setLastSeenTraders } = useAccountStore((s) => s.actions)

  const handleRowClick = () => {
    const url = `/perps/${data.wallet_address}?protocol=${data.protocol}`

    router.push(url)

    setLastSeenTraders({ ...lastSeenTraders, [data.wallet_address]: Date.now() / 1000 })
  }

  return (
    <div
      className={cn("flex-1 rounded-lg border border-border-secondary", {
        "opacity-60": lastSeenTraders[data.wallet_address],
      })}
      onClick={handleRowClick}
    >
      <div className="relative flex items-center justify-between bg-gradient-to-r from-white/[0.04] to-white/10 px-3 py-2">
        <div className="flex items-center gap-2">
          <UserAvatar address={data.wallet_address} hasOpenTrade={data.has_open_trade} />

          <button
            className="group flex items-center gap-1 lg:gap-2"
            onClick={(e) => {
              e.stopPropagation()
              copyClipboard(data.wallet_address)
            }}
          >
            <p className="text-[#5689D6] underline">{formatAddress(data.wallet_address)}</p>
          </button>

          {lastSeenTraders[data.wallet_address] && (
            <p className="absolute left-1/2 -translate-x-1/2 text-xs text-primary">
              Last seen {getEllapsedTime(lastSeenTraders[data.wallet_address] ?? 0)}
            </p>
          )}
        </div>

        <div className="flex items-center gap-2">
          <p className="text-muted-foreground">
            Last Trade {getTimeDifference(data.last_closed_trade)}
          </p>
          <Separator orientation="vertical" />
          <FavoritesButton traderAddress={data.wallet_address} />
        </div>
      </div>

      <div className="flex gap-3 p-3">
        <div className="flex flex-1 flex-col gap-0.5">
          <p className="text-text-secondary">PnL</p>
          <p>{formatCurrency(data.pnl, { abbreviate: true })}</p>
        </div>

        <div className="flex flex-1 flex-col gap-0.5">
          <p className="text-text-secondary">ROI</p>
          <p>{formatPercentage(data.roi)}</p>
        </div>

        <div className="flex flex-1 flex-col gap-0.5">
          <p className="text-text-secondary">TRADES</p>
          <p>{formatAmount(data.trade_count, { abbreviate: true, precision: 1 })}</p>
        </div>

        <div className="flex flex-1 flex-col gap-0.5">
          <p className="text-text-secondary">WIN RATE</p>
          <p>{formatPercentage(data.win_rate)}</p>
        </div>
      </div>
    </div>
  )
}

export default TraderCard
