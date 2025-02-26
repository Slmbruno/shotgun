import { createColumnHelper } from "@tanstack/react-table"

import LiquidationBar from "~/components/LiquidationBar"
import MinMaxPopver from "~/components/MinMaxPopver"
import { Cell, EntryCell } from "~/components/tableCells"
import { Image } from "~/components/ui"

import { PROTOCOLS } from "@shotgun/constants/protocols"
import { Trade } from "@shotgun/types"
import { cn } from "@shotgun/utils"
import { formatAmount } from "@shotgun/utils/format"

const columnHelper = createColumnHelper<Trade>()

export const columns = [
  columnHelper.display({
    header: "Type",
    cell: ({ row }) => (
      <div
        className={cn(
          "w-full rounded-full px-1.5 py-0.5 text-center font-bold",
          row.original.is_long ? "bg-[#60CA8B]/10 text-[#60CA8B]" : "bg-[#E9595C]/10 text-[#E9595C]"
        )}
      >
        {row.original.is_long ? "LONG" : "SHORT"}
      </div>
    ),
  }),
  columnHelper.display({
    header: "Entry",
    cell: ({ row }) => <EntryCell row={row} />,
  }),
  columnHelper.display({
    header: "Protocol",
    cell: ({ row }) => (
      <Image className="size-4 rounded-full" alt="" src={PROTOCOLS[row.original.protocol].image} />
    ),
  }),
  columnHelper.accessor("size", {
    header: () => <MinMaxPopver title="Size" />,
    cell: ({ row }) => <Cell value={row.original.size} colorCoded={false} />,
  }),
  columnHelper.accessor("leverage", {
    header: () => <MinMaxPopver title="Leverage" />,
    cell: ({ row }) => <p>{formatAmount(row.original.leverage, { precision: 1 })}x</p>,
  }),
  columnHelper.display({
    header: "Health",
    cell: ({ row }) => <LiquidationBar data={row.original} />,
  }),
  columnHelper.accessor("unrealised_pnl", {
    header: () => <MinMaxPopver title="Unr. PnL" />,
    cell: ({ row }) => <Cell value={row.original.unrealised_pnl} decimals={2} />,
  }),
]
