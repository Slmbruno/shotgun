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
  // columnHelper.display({
  //   header: "Close",
  //   cell: ({ row }) => {
  //     return <PositionActionsContainer position={row.original.hyperliquid_info?.position} />
  //   },
  // }),
  // columnHelper.display({
  //   header: "TP/SL",
  //   cell: ({ row }) => {
  //     return (
  //       <div className="flex items-center gap-1">
  //         {row.original.hyperliquid_info?.takeProfit?.triggerPx ?? "--"} /{" "}
  //         {row.original.hyperliquid_info?.stopLoss?.triggerPx ?? "--"}
  //         <TPSLDialog
  //           position={row.original.hyperliquid_info?.position}
  //           markPrice={Number(row.original.index_token.price).toString()}
  //           takeProfit={row.original.hyperliquid_info?.takeProfit}
  //           stopLoss={row.original.hyperliquid_info?.stopLoss}
  //         />
  //       </div>
  //     )
  //   },
  // }),
  columnHelper.display({
    header: "Fills",
    cell: ({ row }) => <p>{row.original.hyperliquid_info?.fills}</p>,
  }),
  columnHelper.display({
    id: "actions",
    cell: ({ row }) => (
      <div onClick={(e) => e.stopPropagation()}>
        <PerpsTradeDetailsSheetCell trade={row.original} />
      </div>
    ),
  }),
]
