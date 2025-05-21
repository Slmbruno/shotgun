import { createColumnHelper } from "@tanstack/react-table"

import { DateHeader } from "~/components/DateHeader"
import LiquidationBar from "~/components/LiquidationBar"
import MinMaxPopver from "~/components/MinMaxPopver"
import { Cell, DateCell, EntryCell } from "~/components/tableCells"
import { Image } from "~/components/ui"

import { PROTOCOLS } from "@shotgun/constants/protocols"
import { Trade } from "@shotgun/types"
import { formatAmount } from "@shotgun/utils/format"

const columnHelper = createColumnHelper<Trade>()

export const columns = [
  columnHelper.accessor("open_block_time", {
    id: "Date",
    header: () => <DateHeader tableId="open-orders-table" />,
    enableSorting: true,
    cell: ({ row }) => (
      <DateCell tableId="open-orders-table" timestamp={row.original.open_block_time ?? 0} />
    ),
  }),
  columnHelper.display({
    header: "Entry",
    cell: ({ row }) => <EntryCell trade={row.original} />,
  }),
  columnHelper.display({
    header: "Protocol",
    cell: ({ row }) => (
      <Image className="size-4 rounded-full" alt="" src={PROTOCOLS[row.original.protocol].image} />
    ),
  }),
  columnHelper.accessor("size", {
    id: "Size",
    header: () => <MinMaxPopver title="Size" />,
    cell: ({ row }) => <Cell value={row.original.size} colorCoded={false} />,
  }),
  columnHelper.accessor("leverage", {
    id: "Leverage",
    header: () => <MinMaxPopver title="Leverage" />,
    cell: ({ row }) => <p>{formatAmount(row.original.leverage, { precision: 1 })}x</p>,
  }),
  columnHelper.display({
    header: "Health",
    cell: ({ row }) => <LiquidationBar data={row.original} />,
  }),
  columnHelper.accessor("unrealised_pnl", {
    id: "Unr. PnL",
    header: () => <MinMaxPopver title="Unr. PnL" />,
    cell: ({ row }) => <Cell value={row.original.unrealised_pnl} decimals={2} />,
  }),
]
