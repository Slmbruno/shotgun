import React from "react"
import { useRouter } from "next/navigation"

import { FavoritesButton } from "../../favorites/_components"
import { FeatureEnabled } from "~/components/FeatureEnabled"
import { Cell } from "~/components/tableCells"
import { Skeleton } from "~/components/ui"

import { TraderStats, TraderType } from "@shotgun/types"
import { getTimeDifference } from "@shotgun/utils"
import { formatAddress, formatAmount } from "@shotgun/utils/format"

import { copyClipboard } from "~/utils"
import CopyTradeButton from "./CopyTradeButton"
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
    const url = `/traders/perps/${data.wallet_address}/${data.protocols[0]}`

    router.push(url)
  }

  return (
    <div className="flex items-center border-b" onClick={handleRowClick}>
      <div className="flex flex-1 flex-col truncate px-2 py-2.5">
        <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
          <UserAvatar
            size={20}
            volume={data.avg_volume}
            address={data.wallet_address}
            hasOpenTrade={data.has_open_trade}
            type={TraderType.PERPS}
          />

          <button
            className="group flex items-center gap-1 truncate lg:gap-2"
            onClick={() => copyClipboard(data.wallet_address)}
          >
            <p className="truncate">{formatAddress(data.wallet_address)}</p>
          </button>

          <FavoritesButton
            traderAddress={data.wallet_address}
            size={16}
            type={TraderType.PERPS}
            tableType="perps"
            protocol={data.protocols[0]!}
          />
        </div>

        <p className="text-foreground-tertiary">
          Traded {getTimeDifference(data.last_closed_trade ?? 0)} ago
        </p>
      </div>

      <div className="flex flex-[1.5] flex-col gap-0.5 truncate px-2 py-2.5">
        <div className="flex items-center gap-2">
          <p className="text-foreground-tertiary text-xs whitespace-nowrap">Avg Vol</p>
          <div className="flex gap-1">{formatAmount(data.avg_volume, { abbreviate: true })}</div>
        </div>

        <div className="flex items-center gap-2">
          <p className="text-foreground-tertiary text-xs whitespace-nowrap">Win Rate</p>

          <div className="flex items-center gap-1">
            <Cell value={data.win_rate} percentage decimals={0} colorCoded={false} />
            <p className="text-foreground-tertiary text-xs">
              <span className="text-positive">
                {formatAmount(data.wins, { abbreviate: true, decimals: 0 })}
              </span>
              /
              <span className="text-destructive">
                {formatAmount(data.losses, { abbreviate: true, decimals: 0 })}
              </span>
            </p>
          </div>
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
        <CopyTradeButton data={data} />
      </FeatureEnabled>
    </div>
  )
}

export default PerpsCard
