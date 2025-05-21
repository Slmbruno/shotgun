import { createColumnHelper } from "@tanstack/react-table"
import { Skull } from "lucide-react"

import { DateHeader } from "~/components/DateHeader"
import MinMaxPopver from "~/components/MinMaxPopver"
import {
  Cell,
  DateCell,
  EntryCell,
  LiquidationCell,
  TraderAddressCell,
} from "~/components/tableCells"
import { Image } from "~/components/ui"

import { PROTOCOLS } from "@shotgun/constants/protocols"
import { Trade, TradeStatus } from "@shotgun/types"

import OrdersSizeCell from "./OrdersSizeCell"

const columnHelper = createColumnHelper<Trade>()

export const columns = [
  columnHelper.accessor("close_block_time", {
    id: "Date",
    header: () => <DateHeader tableId="orders-table" />,
    enableSorting: true,
    cell: ({ row }) => (
      <DateCell timestamp={row.original.close_block_time ?? 0} tableId="orders-table" />
    ),
  }),

  columnHelper.display({
    header: "Trader",
    cell: ({ row }) => <TraderAddressCell data={row.original} image />,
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
    header: () => <MinMaxPopver title="Size" />,
    cell: ({ row }) => <OrdersSizeCell data={row.original} />,
  }),
  columnHelper.accessor("leverage", {
    header: () => <MinMaxPopver title="Leverage" />,
    cell: ({ row }) => <p>{row.original.leverage?.toFixed(1)}x</p>,
  }),
  columnHelper.display({
    header: "Liq. Price",
    cell: ({ row }) => <LiquidationCell data={row.original} />,
  }),
  columnHelper.accessor("average_price", {
    header: () => <MinMaxPopver title="Avg. Price" />,
    cell: ({ row }) => <Cell value={row.original.average_price} colorCoded={false} />,
  }),
  columnHelper.display({
    header: "Paid Fees",
    cell: ({ row }) => <Cell value={row.original.fee} colorCoded={false} decimals={2} />,
  }),
  columnHelper.accessor("unrealised_pnl", {
    header: () => <MinMaxPopver title="Unr. PnL" />,
    cell: ({ row }) => <Cell value={row.original.unrealised_pnl} decimals={2} />,
  }),
  columnHelper.accessor("realised_pnl", {
    enableSorting: false,
    header: () => <MinMaxPopver title="PnL" />,
    cell: ({ row }) => (
      <div className="flex items-center gap-1 lg:gap-2">
        {row.original.status === TradeStatus.LIQUIDATED && (
          <Skull size={8} className="stroke-destructive-foreground size-3 lg:size-4" />
        )}
        <Cell value={row.original.realised_pnl} />
      </div>
    ),
  }),
  columnHelper.display({
    header: "Fills",
    cell: ({ row }) => <p>{row.original.fills}</p>,
  }),
]
