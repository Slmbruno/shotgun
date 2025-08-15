import { useEffect, useState } from "react"
import { createColumnHelper } from "@tanstack/react-table"
import { Filter } from "lucide-react"

import { getMigratedTxHash } from "~/app/trade/spot/_components/getMigratedTxHash"
import { Badge } from "~/components/ui/Badge"
import { Tooltip, TooltipContent, TooltipTrigger } from "~/components/ui/Tooltip"

import { cn, getTimeDifference } from "@shotgun/utils"
import { formatAmount } from "@shotgun/utils/format"

import useSpotTradingStore from "~/app/trade/spot/useSpotTradingStore"
import { SpotTradingTradeWithMaxValue } from "."
import AmountCell from "../TradesPanel/AmountCell"
import AmountHeader from "../TradesPanel/AmountHeader"
import PriceCell from "../TradesPanel/PriceCell"
import PriceHeader from "../TradesPanel/PriceHeader"
import SpotTraderCell from "./SpotTraderCell"

const columnHelper = createColumnHelper<SpotTradingTradeWithMaxValue>()

// Component that updates time difference every second
export const TimeAgo = ({
  timestamp,
  className,
  hash,
}: {
  timestamp: number | null
  className?: string
  hash?: string
}) => {
  const [timeAgo, setTimeAgo] = useState(getTimeDifference(timestamp))
  const transactions = useSpotTradingStore((s) => s.transactions)
  const marks = useSpotTradingStore((s) => s.marks)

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

  const migratedEvent = marks.find((m) => m.kind === "MIGRATED")
  const migratedTxHash = getMigratedTxHash(transactions, migratedEvent?.time)
  const isMigrated = migratedTxHash && migratedTxHash === hash

  return (
    <span
      className={cn(
        "text-foreground-tertiary hover:text-foreground flex items-center gap-1",
        className
      )}
    >
      {isMigrated ? <span title="Migrated">Ⓜ️</span> : timeAgo}
    </span>
  )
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
          <TimeAgo timestamp={row.original.time} hash={row.original.hash} />
        </TooltipTrigger>
        <TooltipContent>Open in Solscan</TooltipContent>
      </Tooltip>
    ),
  }),
  columnHelper.display({
    header: "Type",
    cell: ({ row }) => (
      <Badge
        className="font-bold"
        variant={row.original.kind === "buy" ? "positive" : "destructive"}
      >
        {row.original.kind === "buy" ? "Buy" : "Sell"}
      </Badge>
    ),
  }),
  columnHelper.display({
    header: "Token Amount",
    cell: ({ row }) => <p>{formatAmount(row.original.amount, { abbreviate: true })}</p>,
  }),
  columnHelper.display({
    id: "Total USD",
    header: () => <AmountHeader tableId="all-trades-table-amount" />,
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
        <AmountCell
          isSol
          tableId="all-trades-table-amount"
          type={row.original.kind}
          amount={row.original.volume_sol}
          value={row.original.volume_usd}
        />
      </div>
    ),
  }),
  columnHelper.display({
    id: "Price",
    header: () => <PriceHeader tableId="all-trades-table-price" />,
    cell: ({ row }) => (
      <PriceCell
        tableId="all-trades-table-price"
        market_cap={row.original.market_cap_usd}
        value={row.original.price_usd}
      />
    ),
  }),
  columnHelper.display({
    header: "Trader",
    cell: ({ row }) => {
      return (
        <SpotTraderCell
          data={row.original}
          kind={row.original.kind}
          className="group-hover:underline"
        />
      )
    },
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
