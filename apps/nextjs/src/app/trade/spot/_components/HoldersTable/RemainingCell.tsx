import { useCurrencyFormatter } from "@shotgun/hooks"

import { Badge } from "~/components/ui/Badge"

import { TopTrader } from "@shotgun/types/trending"
import { formatPercentage } from "@shotgun/utils/format"

import useSpotTradingStore from "../../useSpotTradingStore"

const RemainingCell = ({ row }: { row: TopTrader }) => {
  const { remaining, remaining_percent } = row

  const price = useSpotTradingStore((s) => s.realTimeTokenInfo?.pool.price)

  const { formatCurrency } = useCurrencyFormatter()

  return (
    <div className="w-full space-y-2">
      <div className="flex items-center justify-between">
        <p>{formatCurrency(remaining * (price ?? 0), { abbreviate: true, precision: 2 })}</p>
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
