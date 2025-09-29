import React from "react"
import { useRouter } from "next/navigation"
import { Zap } from "lucide-react"

import { FavoritesButton } from "../../favorites/_components"
import UserAvatar from "../../perps/_components/UserAvatar"
import { FeatureEnabled } from "~/components/FeatureEnabled"
import { Cell } from "~/components/tableCells"
import { Skeleton } from "~/components/ui"

import { TraderType } from "@shotgun/types"
import { SpotProtocolKeys } from "@shotgun/types/protocols"
import { Spot } from "@shotgun/types/spot"
import { getTimeDifference } from "@shotgun/utils"
import { formatAddress, formatAmount } from "@shotgun/utils/format"

import { copyClipboard } from "~/utils"

export const SkeletonSpotCard = () => (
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
  data: Spot
}

const SpotCard = ({ data }: Props) => {
  const router = useRouter()

  const handleRowClick = () => {
    const url = `/traders/spot/${data.wallet_address}`

    router.push(url)
  }

  return (
    <div className="flex items-center border-b" onClick={handleRowClick}>
      <div
        className="flex flex-1 flex-col truncate px-2 py-2.5"
        onClick={(e) => {
          e.preventDefault()
          e.stopPropagation()
        }}
      >
        <div className="flex items-center gap-1">
          <UserAvatar
            address={data.wallet_address}
            volume={data.avg_buy_amount}
            hasOpenTrade={false}
            type={TraderType.SPOT}
          />

          <button
            className="group flex items-center gap-1 truncate lg:gap-2"
            onClick={() => copyClipboard(data.wallet_address)}
          >
            <p className="truncate">{formatAddress(data.wallet_address)}</p>
          </button>

          <FavoritesButton
            size={16}
            tableType="spot"
            type={TraderType.SPOT}
            traderAddress={data.wallet_address}
            protocol={SpotProtocolKeys.SOLANA}
          />
        </div>

        <p className="text-foreground-tertiary">Traded {getTimeDifference(data.last_trade)} ago</p>
      </div>

      <div className="flex flex-[1.5] flex-col gap-0.5 truncate px-2 py-2.5">
        <div className="flex items-center gap-2">
          <p className="text-foreground-tertiary text-xs whitespace-nowrap">Avg Order</p>
          <p>{formatAmount(data.avg_buy_amount, { abbreviate: true })}</p>
        </div>

        <div className="flex items-center gap-2">
          <p className="text-foreground-tertiary text-xs whitespace-nowrap">Win Rate</p>
          <Cell value={data.win_rate} percentage decimals={0} colorCoded={false} />
          <p className="text-foreground-tertiary text-xs">
            <span className="text-positive">
              {formatAmount(data.number_buys, { abbreviate: true, decimals: 0 })}
            </span>
            /
            <span className="text-destructive">
              {formatAmount(data.number_sells, { abbreviate: true, decimals: 0 })}
            </span>
          </p>
        </div>
      </div>

      <div className="flex flex-1 flex-col gap-0.5 truncate px-2 py-2.5">
        <div className="flex items-center gap-2">
          <p className="text-foreground-tertiary text-xs whitespace-nowrap">PnL</p>
          <Cell value={data.pnl} signed />
        </div>

        <div className="flex items-center gap-2">
          <p className="text-foreground-tertiary text-xs whitespace-nowrap">ROI</p>
          <Cell value={data.roi} percentage decimals={0} signed />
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

export default SpotCard
