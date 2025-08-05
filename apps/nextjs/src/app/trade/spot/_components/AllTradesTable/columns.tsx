import { useEffect, useState } from "react"
import { createColumnHelper } from "@tanstack/react-table"
import { Filter } from "lucide-react"

import { Cell } from "~/components/tableCells"
import { Badge } from "~/components/ui/Badge"
import { Tooltip, TooltipContent, TooltipTrigger } from "~/components/ui/Tooltip"

import { cn, getTimeDifference } from "@shotgun/utils"
import { formatAmount } from "@shotgun/utils/format"

import { SpotTradingTradeWithMaxValue } from "."
import SpotTraderCell from "./SpotTraderCell"

const columnHelper = createColumnHelper<SpotTradingTradeWithMaxValue>()

// Component that updates time difference every second
export const TimeAgo = ({
  timestamp,
  className,
}: {
  timestamp: number | null
  className?: string
}) => {
  const [timeAgo, setTimeAgo] = useState(getTimeDifference(timestamp))

  // Update immediately when timestamp changes
  useEffect(() => {
    setTimeAgo(getTimeDifference(timestamp))
  }, [timestamp])

  useEffect(() => {
    const interval = setInterval(() => {
      setTimeAgo(getTimeDifference(timestamp))
    }, 1000)

    return () => clearInterval(interval)
  }, [timestamp])

  return <p className={cn(className)}>{timeAgo}</p>
}

export const columns = [
  columnHelper.accessor("time", {
    enableSorting: false,
    header: "Age",
    cell: ({ row }) => (
      <Tooltip>
        <TooltipTrigger
          className="hover:underline"
          onClick={(e) => {
            e.stopPropagation()
            window.open(`https://solscan.io/tx/${row.original.hash}`, "_blank")
          }}
        >
          <TimeAgo timestamp={row.original.time} />
        </TooltipTrigger>
        <TooltipContent>Open in Solscan</TooltipContent>
      </Tooltip>
    ),
  }),
  columnHelper.display({
    header: "Type",
    cell: ({ row }) => (
      <Badge
        variant={row.original.kind === "buy" ? "positive" : "destructive"}
        className="font-medium"
      >
        {row.original.kind === "buy" ? "BUY" : "SELL"}
      </Badge>
    ),
  }),
  columnHelper.display({
    header: "Price",
    cell: ({ row }) => <Cell value={row.original.price_usd} colorCoded={false} precision={4} />,
  }),

  columnHelper.display({
    header: "Token Amount",
    cell: ({ row }) => <p>{formatAmount(row.original.amount, { abbreviate: true })}</p>,
  }),
  columnHelper.display({
    header: "Total USD",
    cell: ({ row }) => (
      <div className={cn("flex size-full items-center bg-gradient-to-r")}>
        <span
          style={{
            width: `${(row.original.volume_usd / row.original.maxValue) * 100}%`,
          }}
          className={cn(
            "absolute top-0 left-0 h-full bg-gradient-to-r",
            row.original.kind === "buy"
              ? "from-positive/[0.01] to-positive/10"
              : "from-destructive/[0.01] to-destructive/10"
          )}
        />
        <Cell
          value={row.original.volume_usd}
          precision={4}
          decimals={2}
          className={cn(row.original.kind === "buy" ? "text-positive" : "text-destructive")}
        />
      </div>
    ),
  }),
  columnHelper.display({
    header: "Trader",
    cell: ({ row }) => <SpotTraderCell data={row.original} className="group-hover:underline" />,
  }),
  columnHelper.display({
    id: "Actions",
    cell: () => (
      <div className="flex items-center gap-2.5">
        <Filter className="size-4 text-red-500" />
      </div>
    ),
  }),
]
