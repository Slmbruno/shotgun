import React from "react"

import { MarketGlobalStats } from "@shotgun/types"
import { formatAmount, formatPercentage } from "@shotgun/utils/format"

type Props = {
  data: MarketGlobalStats
}

const BullsVSBearsCard = ({ data }: Props) => {
  const longPercentage =
    (data.long_total_count * 100) / (data.long_total_count + data.short_total_count)

  return (
    <div className="border-border-secondary border-y px-4 py-3 lg:py-4">
      <div className="flex w-full items-center justify-between">
        <p className="text-positive whitespace-nowrap">
          BULLS <span className="text-foreground">{formatPercentage(longPercentage)}</span>
        </p>
        <p className="text-destructive whitespace-nowrap">
          <span className="text-foreground">{formatPercentage(100 - longPercentage)}</span> BEARS
        </p>
      </div>

      <div className="bg-destext-destructive mt-1 mb-2 flex h-1 w-full gap-1 rounded-3xl lg:h-2">
        <div className="bg-positive h-full rounded-3xl" style={{ width: `${longPercentage}%` }} />
      </div>

      <div className="text-muted-foreground flex w-full items-center justify-between text-xs">
        <p>{formatAmount(data.long_total_count, { decimals: 0 })} Orders</p>
        <p>{formatAmount(data.short_total_count, { decimals: 0 })} Orders</p>
      </div>
    </div>
  )
}

export default BullsVSBearsCard
