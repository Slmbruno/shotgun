import { createColumnHelper } from "@tanstack/react-table"
import { Skull } from "lucide-react"

import SharePnLDialog from "~/app/traders/spot/_components/SharePnLDialog"
import { DateHeader } from "~/components/DateHeader"
import MinMaxPopver from "~/components/MinMaxPopver"
import { Cell, DateCell, LiquidationCell, TraderAddressCell } from "~/components/tableCells"
import AssetCell from "~/components/tableCells/AssetCell"
import { Badge } from "~/components/ui/Badge"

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
    header: "Asset",
    cell: ({ row }) => <AssetCell trade={row.original} />,
  }),
  columnHelper.display({
    header: "Type",
    cell: ({ row }) => (
      <Badge variant={row.original.is_long ? "positive" : "destructive"} className="font-medium">
        {row.original.is_long ? "LONG" : "SHORT"}
      </Badge>
    ),
  }),
  // columnHelper.display({
  //   header: "Protocol",
  //   cell: ({ row }) => (
  //     <Image className="size-4 rounded-full" alt="" src={PERPS_PROTOCOLS[row.original.protocol].image} />
  //   ),
  // }),
  columnHelper.accessor("size", {
    id: "Size",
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
  columnHelper.accessor("entry_price", {
    id: "Entry Price",
    header: () => <MinMaxPopver title="Entry Price" />,
    cell: ({ row }) => (
      <Cell
        value={row.original.entry_price}
        colorCoded={false}
        precision={2}
        className="text-base font-medium"
      />
    ),
  }),
  columnHelper.display({
    header: "Paid Fees",
    cell: ({ row }) => <Cell value={row.original.fee} colorCoded={false} decimals={2} />,
  }),
  columnHelper.accessor("realised_pnl", {
    id: "PnL",
    header: () => <MinMaxPopver title="PnL" />,
    cell: ({ row }) => (
      <div className="flex flex-col gap-1 text-end">
        <div className="flex items-center gap-1">
          {row.original.status === TradeStatus.LIQUIDATED && (
            <Skull size={8} className="stroke-destructive-foreground size-3 lg:size-4" />
          )}
          <Cell value={row.original.realised_pnl} decimals={2} className="text-base font-medium" />
        </div>
        <Cell value={row.original.roi} decimals={2} percentage className="text-xs opacity-60" />
      </div>
    ),
  }),
  columnHelper.display({
    header: "Fills",
    cell: ({ row }) => <p>{row.original.fills}</p>,
  }),
  columnHelper.display({
    header: "Share",
    cell: ({ row }) => (
      <div onClick={(e) => e.stopPropagation()}>
        <SharePnLDialog
          data={{
            pnl: row.original.realised_pnl ?? 0,
            roi: row.original.roi ?? 0,
            bought: row.original.size,
            leverage: row.original.leverage,
            sold: row.original.size,
            type: row.original.is_long ? "long" : "short",
          }}
        />
      </div>
    ),
  }),
]
