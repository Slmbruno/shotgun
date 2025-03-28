import { createColumnHelper } from "@tanstack/react-table"
import { Clock } from "lucide-react"

import LiquidationBar from "~/components/LiquidationBar"
import MinMaxPopver from "~/components/MinMaxPopver"
import { Cell, EntryCell } from "~/components/tableCells"
import { Image } from "~/components/ui"

import { PROTOCOLS } from "@shotgun/constants/protocols"
import { Trade } from "@shotgun/types"
import { getTimeDifference } from "@shotgun/utils"
import { formatAmount } from "@shotgun/utils/format"

const columnHelper = createColumnHelper<Trade>()

export const columns = [
  columnHelper.accessor("open_block_time", {
    header: () => <Clock size={12} className="shrink-0" />,
    enableSorting: true,
    cell: ({ row }) => (
      <p className="text-muted-foreground">{getTimeDifference(row.original.open_block_time)}</p>
    ),
  }),
  columnHelper.display({
    header: "Entry",
    cell: ({ row }) => <EntryCell row={row} />,
  }),
  columnHelper.display({
    header: "Protocol",
    cell: ({ row }) => (
      <Image className="size-4 rounded-full" alt="" src={PROTOCOLS[row.original.protocol].image} />
    ),
  }),
  columnHelper.accessor("size", {
    header: () => <MinMaxPopver title="Size" />,
    cell: ({ row }) => <Cell value={row.original.size} colorCoded={false} />,
  }),
  columnHelper.accessor("leverage", {
    header: () => <MinMaxPopver title="Leverage" />,
    cell: ({ row }) => <p>{formatAmount(row.original.leverage, { precision: 1 })}x</p>,
  }),
  columnHelper.display({
    header: "Health",
    cell: ({ row }) => <LiquidationBar data={row.original} />,
  }),
  columnHelper.accessor("unrealised_pnl", {
    header: () => <MinMaxPopver title="Unr. PnL" />,
    cell: ({ row }) => <Cell value={row.original.unrealised_pnl} decimals={2} />,
  }),
]
