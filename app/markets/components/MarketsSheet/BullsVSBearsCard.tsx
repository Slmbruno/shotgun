import React from "react"

import { MarketGlobalStats } from "../../../../types"
import { formatAmount, formatPercentage } from "../../../../utils/format"

type Props = {
  data: MarketGlobalStats
}

const BullsVSBearsCard = ({ data }: Props) => {
  const longPercentage =
    (data.long_total_volume * 100) / (data.long_total_volume + data.short_total_volume)

  return (
    <div className="border-y border-border-secondary px-4 py-3 lg:py-4">
      <div className="flex w-full items-center justify-between">
        <p className="whitespace-nowrap text-[#539A67]">
          BULLS <span className="text-text">{formatPercentage(longPercentage)}</span>
        </p>
        <p className="whitespace-nowrap text-[#C46363]">
          <span className="text-text">{formatPercentage(100 - longPercentage)}</span> BEARS
        </p>
      </div>

      <div className="mb-2 mt-1 flex h-1 w-full gap-1 rounded-3xl bg-[#C46363] lg:h-2">
        <div
          className="h-full rounded-3xl bg-[rgb(83,154,103)]"
          style={{ width: `${longPercentage}%` }}
        />
      </div>

      <div className="flex w-full items-center justify-between text-xs text-text-muted">
        <p>{formatAmount(data.long_total_count, { decimals: 0 })} Orders</p>
        <p>{formatAmount(data.short_total_count, { decimals: 0 })} Orders</p>
      </div>
    </div>
  )
}

export default BullsVSBearsCard
