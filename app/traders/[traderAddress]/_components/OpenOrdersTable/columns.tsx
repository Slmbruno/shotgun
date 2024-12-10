import { createColumnHelper } from "@tanstack/react-table"

import { Cell, EntryCell, SizeCell } from "~/components/tableCells"

import { Trade } from "~/types"

const columnHelper = createColumnHelper<Trade>()

export const columns = [
  columnHelper.display({
    header: "Entry",
    cell: ({ row }) => <EntryCell row={row} denom={false} />,
  }),
  columnHelper.display({
    header: "Avg. Price",
    cell: ({ row }) => <Cell value={row.original.average_price} colorCoded={false} />,
  }),
  columnHelper.accessor("size", {
    header: "Size",
    cell: ({ row }) => <SizeCell data={row.original} />,
  }),
  columnHelper.display({
    header: "Unr. PnL",
    cell: ({ row }) => <Cell value={row.original.unrealised_pnl} decimals={2} />,
  }),
]
