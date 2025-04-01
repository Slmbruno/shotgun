import { createColumnHelper } from "@tanstack/react-table"

import { Cell, EntryCell, SizeCell } from "~/components/tableCells"

import { Trade } from "@shotgun/types"

const columnHelper = createColumnHelper<Trade>()

export const columns = [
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
]
