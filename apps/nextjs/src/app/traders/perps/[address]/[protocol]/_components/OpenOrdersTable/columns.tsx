import { createColumnHelper } from "@tanstack/react-table"

import LiquidationBar from "~/components/LiquidationBar"
import MinMaxPopver from "~/components/MinMaxPopver"
import { Cell } from "~/components/tableCells"
import AssetCell from "~/components/tableCells/AssetCell"
import { Badge } from "~/components/ui/Badge"

import { Trade } from "@shotgun/types"

import { PerpsTradeDetailsSheetCell, PositionValueCell, SizeCell } from "./SizeCell"

const columnHelper = createColumnHelper<Trade>()

export const columns = [
  columnHelper.display({
    id: "Asset",
    header: "Asset",
    cell: ({ row }) => <AssetCell trade={row.original} />,
  }),
  columnHelper.display({
    header: "Type",
    cell: ({ row }) => (
      <Badge variant={row.original.is_long ? "positive" : "destructive"}>
        {row.original.is_long ? "LONG" : "SHORT"}
      </Badge>
    ),
  }),
  columnHelper.accessor("size", {
    header: () => <MinMaxPopver title="Size" />,
    cell: ({ row }) => <SizeCell row={row} />,
  }),
  columnHelper.accessor("uiSize", {
    header: () => <MinMaxPopver title="Position Value" />,
    cell: ({ row }) => <PositionValueCell row={row} />,
  }),
  columnHelper.accessor("unrealised_pnl", {
    header: () => <MinMaxPopver title="Unr. PnL" />,
    cell: ({ row }) => (
      <div className="flex flex-col gap-1">
        <Cell value={row.original.unrealised_pnl} precision={3} />
        <Cell value={row.original.unrealised_roi} decimals={2} percentage className="text-xs" />
      </div>
    ),
  }),
  columnHelper.accessor("entry_price", {
    header: () => <MinMaxPopver title="Entry Price" />,
    cell: ({ row }) => <Cell value={row.original.entry_price} colorCoded={false} decimals={3} />,
  }),
  columnHelper.accessor("index_token.price", {
    header: () => <MinMaxPopver title="Current Price" />,
    cell: ({ row }) => (
      <Cell value={row.original.index_token.price} colorCoded={false} decimals={3} />
    ),
  }),
  columnHelper.display({
    header: "Health",
    cell: ({ row }) => <LiquidationBar data={row.original} />,
  }),
  columnHelper.display({
    id: "actions",
    cell: ({ row }) => <PerpsTradeDetailsSheetCell trade={row.original} />,
  }),
]
