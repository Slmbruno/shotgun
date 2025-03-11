import React from "react"
import { useRouter } from "next/navigation"
import { Zap } from "lucide-react"

import FavoritesButton from "~/app/(traders)/favorites/_components/FavoritesButton"
import { FeatureEnabled } from "~/components/FeatureEnabled"
import { Cell } from "~/components/tableCells"
import { Skeleton } from "~/components/ui"

import { TraderStats, TraderType } from "@shotgun/types"
import { getPerpsTag, getTimeDifference } from "@shotgun/utils"
import { formatAddress, formatAmount } from "@shotgun/utils/format"

import { copyClipboard } from "~/utils"
import UserAvatar from "./UserAvatar"

export const SkeletonTraderCard = () => (
  <div className="flex items-center border-b border-white/5">
    <div className="flex w-full flex-col gap-0.5 truncate px-2 py-2.5">
      <Skeleton className="h-10 w-full" />
    </div>

    <div className="flex w-full flex-col gap-0.5 truncate px-2 py-2.5">
      <Skeleton className="h-10 w-full" />
    </div>
    <div className="flex w-full flex-col gap-0.5 truncate px-2 py-2.5">
      <Skeleton className="h-10 w-full" />
    </div>

    <FeatureEnabled featureFlag="QA_TESTING">
      <div className="flex w-[50%] flex-col gap-0.5 truncate px-2 py-2.5">
        <Skeleton className="h-10 w-full" />
      </div>
    </FeatureEnabled>
  </div>
)

type Props = {
  data: TraderStats
}

const PerpsCard = ({ data }: Props) => {
  const router = useRouter()

  const handleRowClick = () => {
    const url = `/perps/${data.wallet_address}?protocol=${data.protocol}`

    router.push(url)
  }

  return (
    <div className="flex items-center border-b border-white/5" onClick={handleRowClick}>
      <div className="flex flex-1 flex-col truncate px-2 py-2.5">
        <div className="flex items-center gap-1">
          <UserAvatar size={16} address={data.wallet_address} hasOpenTrade={data.has_open_trade} />

          <button
            className="group flex items-center gap-1 truncate lg:gap-2"
            onClick={(e) => {
              e.stopPropagation()
              copyClipboard(data.wallet_address)
            }}
          >
            <p className="truncate">{formatAddress(data.wallet_address)}</p>
          </button>
          <p className="text-[9px] leading-none">{getPerpsTag(data.avg_volume)}</p>
          <FavoritesButton traderAddress={data.wallet_address} size={12} type={TraderType.PERPS} />
        </div>

        <p className="text-muted-foreground">
          Traded {getTimeDifference(data.last_closed_trade)} ago
        </p>
      </div>

      <div className="flex flex-[1.5] flex-col gap-0.5 truncate px-2 py-2.5">
        <div className="flex items-center gap-2">
          <p className="whitespace-nowrap text-xs text-muted-foreground">AVG VOL</p>
          <div className="flex gap-1"></div>
        </div>

        <div className="flex items-center gap-2">
          <p className="whitespace-nowrap text-xs text-muted-foreground">WIN RATE</p>

          <div className="flex">
            <Cell value={data.win_rate} percentage decimals={0} colorCoded={false} />
            <p>
              {formatAmount(data.trade_count, { abbreviate: true, precision: 1 })}{" "}
              <span className="text-xs text-muted-foreground">{data.wins + "/" + data.losses}</span>
            </p>
          </div>
        </div>
      </div>

      <div className="flex flex-1 flex-col gap-0.5 truncate px-2 py-2.5">
        <div className="flex items-center gap-2">
          <p className="whitespace-nowrap text-xs text-muted-foreground">ROI</p>
          <Cell value={data.roi} percentage decimals={0} />
        </div>

        <div className="flex items-center gap-2">
          <p className="whitespace-nowrap text-xs text-muted-foreground">PnL</p>
          <Cell value={data.pnl} />
        </div>
      </div>

      <FeatureEnabled featureFlag="QA_TESTING">
        <div className="flex w-9 flex-col gap-0.5 truncate px-2 py-2.5">
          <Zap size={16} className="mx-auto" />
        </div>
      </FeatureEnabled>
    </div>
  )
}

export default PerpsCard
