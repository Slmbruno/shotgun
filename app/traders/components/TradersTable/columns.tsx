"use client"

import { createColumnHelper } from "@tanstack/react-table"

import QuickCopySheet from "../../[traderAddress]/_components/QuickCopySheet"
import { Cell, DurationCell } from "~/components/tableCells"
import AccountCell from "~/components/tableCells/AccountCell"
import FavoritesCell from "~/components/tableCells/FavoritesCell"

import { statsKeysLabelMap, TraderStats } from "~/types"
import { getTimeDifference } from "~/utils"
import { formatAmount } from "~/utils/format"

const columnHelper = createColumnHelper<TraderStats>()

export const columns = [
  columnHelper.display({
    id: "Favorites",
    cell: ({ row }) => <FavoritesCell data={row.original} />,
  }),
  columnHelper.display({
    header: "Account",
    cell: ({ row }) => <AccountCell data={row.original} />,
  }),
  columnHelper.accessor("last_closed_trade", {
    header: statsKeysLabelMap["last_closed_trade"],
    cell: ({ row }) => <p>{getTimeDifference(row.original.last_closed_trade)}</p>,
  }),
  columnHelper.accessor("pnl", {
    header: statsKeysLabelMap["pnl"],
    cell: ({ row }) => <Cell value={row.original.pnl} />,
  }),
  columnHelper.accessor("total_gain", {
    header: statsKeysLabelMap["total_gain"],
    cell: ({ row }) => <Cell value={row.original.total_gain} />,
  }),
  columnHelper.accessor("total_loss", {
    header: statsKeysLabelMap["total_loss"],
    cell: ({ row }) => <Cell value={row.original.total_loss} />,
  }),
  columnHelper.accessor("avg_volume", {
    header: statsKeysLabelMap["avg_volume"],
    cell: ({ row }) => <Cell colorCoded={false} value={row.original.avg_volume} />,
  }),
  columnHelper.accessor("roi", {
    header: statsKeysLabelMap["roi"],
    cell: ({ row }) => <Cell percentage value={row.original.roi} />,
  }),
  columnHelper.accessor("min_roi", {
    header: statsKeysLabelMap["min_roi"],
    cell: ({ row }) => <Cell percentage value={row.original.min_roi} />,
  }),
  columnHelper.accessor("max_roi", {
    header: statsKeysLabelMap["max_roi"],
    cell: ({ row }) => <Cell percentage value={row.original.max_roi} />,
  }),
  columnHelper.accessor("trade_count", {
    header: statsKeysLabelMap["trade_count"],
    cell: ({ row }) => <p>{row.original.trade_count}</p>,
  }),
  columnHelper.accessor("wins", {
    header: statsKeysLabelMap["wins"],
    cell: ({ row }) => <p>{row.original.wins}</p>,
  }),
  columnHelper.accessor("losses", {
    header: statsKeysLabelMap["losses"],
    cell: ({ row }) => <p>{row.original.losses}</p>,
  }),
  columnHelper.accessor("win_rate", {
    header: statsKeysLabelMap["win_rate"],
    cell: ({ row }) => (
      <Cell percentage colorCoded={false} value={row.original.win_rate} decimals={1} />
    ),
  }),
  columnHelper.accessor("profit_rate", {
    header: statsKeysLabelMap["profit_rate"],
    cell: ({ row }) => <Cell percentage colorCoded={false} value={row.original.profit_rate} />,
  }),
  columnHelper.accessor("win_loss_ratio", {
    header: statsKeysLabelMap["win_loss_ratio"],
    cell: ({ row }) => <p>{row.original.win_loss_ratio}</p>,
  }),
  columnHelper.accessor("order_pos_ratio", {
    header: statsKeysLabelMap["order_pos_ratio"],
    cell: ({ row }) => <p>{row.original.order_pos_ratio}</p>,
  }),
  columnHelper.accessor("pnl_ratio", {
    header: statsKeysLabelMap["pnl_ratio"],
    cell: ({ row }) => <p>{row.original.pnl_ratio}</p>,
  }),
  columnHelper.accessor("profit_factor", {
    header: statsKeysLabelMap["profit_factor"],
    cell: ({ row }) => <p>{formatAmount(row.original.profit_factor)}</p>,
  }),
  columnHelper.accessor("avg_leverage", {
    header: statsKeysLabelMap["avg_leverage"],
    cell: ({ row }) => <p>{row.original.avg_leverage}x</p>,
  }),
  columnHelper.accessor("min_leverage", {
    header: statsKeysLabelMap["min_leverage"],
    cell: ({ row }) => <p>{row.original.min_leverage}x</p>,
  }),
  columnHelper.accessor("max_leverage", {
    header: statsKeysLabelMap["max_leverage"],
    cell: ({ row }) => <p>{row.original.max_leverage}x</p>,
  }),
  columnHelper.accessor("avg_duration", {
    header: statsKeysLabelMap["avg_duration"],
    cell: ({ row }) => <DurationCell value={row.original.avg_duration} />,
  }),
  columnHelper.accessor("min_duration", {
    header: statsKeysLabelMap["min_duration"],
    cell: ({ row }) => <DurationCell value={row.original.min_duration} />,
  }),
  columnHelper.accessor("max_duration", {
    header: statsKeysLabelMap["max_duration"],
    cell: ({ row }) => <DurationCell value={row.original.max_duration} />,
  }),
  columnHelper.accessor("max_drawdown_pnl", {
    header: statsKeysLabelMap["max_drawdown_pnl"],
    cell: ({ row }) => <Cell value={row.original.max_drawdown_pnl} percentage />,
  }),
  columnHelper.display({
    id: "Copy",
    cell: ({ row }) => {
      const shouldRenderButton = Math.random() > 0.5

      return shouldRenderButton ? (
        <QuickCopySheet data={row.original}>
          <button className="mx-auto w-20 rounded-md border border-[#7C95F0] bg-[#7C95F0]/5 py-[5px] text-[#7C95F0] hover:bg-[#7C95F0]/10">
            Copy
          </button>
        </QuickCopySheet>
      ) : (
        <div className="mx-auto w-20 rounded-md bg-[#5A5C65]/5 py-[5px] text-center text-[#5A5C65]">
          Copying
        </div>
      )
    },
  }),
]
