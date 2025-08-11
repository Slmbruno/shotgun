import { createColumnHelper } from "@tanstack/react-table"
import { Clock } from "lucide-react"

import { Cell, EntryCell, SizeCell } from "~/components/tableCells"

import { Trade } from "@shotgun/types"
import { getTimeDifference } from "@shotgun/utils"

const columnHelper = createColumnHelper<Trade>()

export const columns = [
  columnHelper.display({
    header: () => <Clock size={12} className="shrink-0" />,
    id: "time",
    cell: ({ row }) => (
      <p className="text-foreground-tertiary">
        {getTimeDifference(row.original.open_block_time ?? 0)}
      </p>
    ),
  }),
  // columnHelper.display({
  //   header: "Trader",
  //   cell: ({ row }) => <TraderAddressCell data={row.original} image />,
  // }),
  columnHelper.display({
    header: "Entry",
    cell: ({ row }) => <EntryCell trade={row.original} />,
  }),
  columnHelper.accessor("size", {
    header: "Size",
    cell: ({ row }) => <SizeCell data={row.original} />,
  }),
  columnHelper.display({
    header: "Unr. PnL",
    cell: ({ row }) => <Cell value={row.original.unrealised_pnl} />,
  }),
  columnHelper.display({
    header: "PnL",
    cell: ({ row }) => <Cell value={row.original.realised_pnl} />,
  }),
]
