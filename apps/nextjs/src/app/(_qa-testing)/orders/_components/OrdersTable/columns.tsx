import { createColumnHelper } from "@tanstack/react-table"
import { Clock, Skull } from "lucide-react"

import MinMaxPopver from "~/components/MinMaxPopver"
import { Cell, EntryCell, LiquidationCell, TraderAddressCell } from "~/components/tableCells"
import { Image } from "~/components/ui"

import { PROTOCOLS } from "@shotgun/constants/protocols"
import { Trade, TradeStatus } from "@shotgun/types"
import { getTimeDifference } from "@shotgun/utils"

import OrdersSizeCell from "./OrdersSizeCell"
import TypeCell from "./TypeCell"

const columnHelper = createColumnHelper<Trade>()

export const columns = [
  columnHelper.accessor("open_block_time", {
    header: () => <Clock size={12} className="shrink-0" />,
    enableSorting: true,
    cell: ({ row }) => (
      <p className="text-text-secondary">{getTimeDifference(row.original.open_block_time)}</p>
    ),
  }),
  columnHelper.display({
    header: "Type",
    cell: ({ row }) => <TypeCell data={row.original} />,
  }),
  columnHelper.display({
    header: "Protocol",
    cell: ({ row }) => (
      <Image className="size-4 rounded-full" alt="" src={PROTOCOLS[row.original.protocol].image} />
    ),
  }),
  columnHelper.display({
    header: "Trader",
    cell: ({ row }) => <TraderAddressCell data={row.original} image />,
  }),
  columnHelper.display({
    header: "Entry",
    cell: ({ row }) => <EntryCell row={row} />,
  }),
  columnHelper.accessor("size", {
    header: () => <MinMaxPopver title="Size" />,
    cell: ({ row }) => <OrdersSizeCell data={row.original} />,
  }),
  columnHelper.accessor("leverage", {
    header: () => <MinMaxPopver title="Leverage" />,
    cell: ({ row }) => <p>{row.original.leverage.toFixed(1)}x</p>,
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
    header: () => <MinMaxPopver title="PnL" />,
    cell: ({ row }) => (
      <div className="flex items-center gap-1 lg:gap-3">
        {row.original.status === TradeStatus.LIQUIDATED && (
          <Skull size={8} className="size-3 stroke-[#E57070] lg:size-4" />
        )}
        <Cell value={row.original.realised_pnl} />
      </div>
    ),
  }),
]
