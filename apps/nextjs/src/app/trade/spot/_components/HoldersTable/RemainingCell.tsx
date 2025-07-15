import { Badge } from "~/components/ui/Badge"

import { Holder, TopTrader } from "@shotgun/types/trending"
import { formatAmount, formatPercentage } from "@shotgun/utils/format"

const RemainingCell = ({ row }: { row: Holder | TopTrader }) => {
  const { remaining, remaining_percent } = row

  return (
    <div className="w-full space-y-2">
      <div className="flex items-center justify-between">
        <p>{formatAmount(remaining * (row.price ?? 0), { abbreviate: true })}</p>
        <Badge variant="secondary">{formatPercentage(remaining_percent, { decimals: 2 })}</Badge>
      </div>

      <div className="bg-input h-1 w-full rounded-full">
        <div
          className="bg-positive h-full rounded-full"
          style={{ width: `${remaining_percent}%` }}
        />
      </div>
    </div>
  )
}

export default RemainingCell
