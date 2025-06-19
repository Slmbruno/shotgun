import React from "react"

import { useCurrencyFormatter } from "@shotgun/hooks"
import { TopTrader } from "node_modules/@shotgun/hooks/src/trade/useTopTradersQuery"

import { Badge } from "~/components/ui/Badge"

import { formatPercentage } from "@shotgun/utils/format"

const RemainingCell = ({ data }: { data: TopTrader }) => {
  const { formatCurrency } = useCurrencyFormatter()

  const percentage = (data.remaining / data.bought) * 100
  return (
    <div className="w-full space-y-1.5">
      <div className="flex w-full items-center justify-between">
        <p>{formatCurrency(data.remaining, { abbreviate: true })}</p>
        <Badge variant="secondary">{formatPercentage(percentage)}</Badge>
      </div>

      <div className="bg-input h-1 w-full rounded-full">
        <span className="bg-muted-foreground flex h-full" style={{ width: `${percentage}%` }} />
      </div>
    </div>
  )
}

export default RemainingCell
