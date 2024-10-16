import { createColumnHelper } from "@tanstack/react-table"

import { TraderAddressCell } from "../../../../components/tableCells"
import EntryCell from "../../../../components/tableCells/EntryCell"
import SizeCell from "../../../../components/tableCells/SizeCell"
import { Trade } from "../../../../types"

const columnHelper = createColumnHelper<Trade>()

export const columns = [
  columnHelper.display({
    header: "Trader",
    cell: ({ row }) => <TraderAddressCell data={row.original} />,
  }),
  columnHelper.display({
    header: "Entry",
    cell: ({ row }) => <EntryCell row={row} />,
  }),
  columnHelper.display({
    header: "Size",
    cell: ({ row }) => <SizeCell data={row.original} />,
  }),
]
