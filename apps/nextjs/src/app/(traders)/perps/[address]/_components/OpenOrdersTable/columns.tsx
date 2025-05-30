import { createColumnHelper } from "@tanstack/react-table"

import MinMaxPopver from "~/components/MinMaxPopver"
import { Cell } from "~/components/tableCells"
import AssetCell from "~/components/tableCells/AssetCell"
import HealthCell from "~/components/tableCells/HealthCell"
import { Badge } from "~/components/ui/Badge"

import { Trade } from "@shotgun/types"
import { formatAmount } from "@shotgun/utils/format"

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
      <Badge variant={row.original.is_long ? "positive" : "destructive"} className="font-medium">
        {row.original.is_long ? "LONG" : "SHORT"}
      </Badge>
    ),
  }),
  // columnHelper.display({
  //   header: "Protocol",
  //   cell: ({ row }) => (
  //     <Image className="size-4 rounded-full" alt="" src={PROTOCOLS[row.original.protocol].image} />
  //   ),
  // }),
  columnHelper.accessor("size", {
    id: "Size",
    header: () => <MinMaxPopver title="Size" />,
    cell: ({ row }) => (
      <div className="flex flex-col gap-1">
        <p className="text-base font-medium">{formatAmount(row.original.size, { precision: 2 })}</p>
        <p className="text-muted-foreground text-xs">
          {formatAmount(row.original.size / row.original.entry_price, {
            precision: 2,
          })}{" "}
          {row.original.index_token.denom}
        </p>
      </div>
    ),
  }),
  columnHelper.accessor("unrealised_pnl", {
    id: "Unr. PnL",
    header: () => <MinMaxPopver title="Unr. PnL" />,
    cell: ({ row }) => (
      <div className="flex flex-col gap-1 text-end">
        <Cell value={row.original.unrealised_pnl} decimals={2} className="text-base font-medium" />
        <Cell
          value={((row.original.unrealised_pnl ?? 0) / row.original.average_price) * 100}
          decimals={2}
          percentage
          className="text-xs opacity-60"
        />
      </div>
    ),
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
    header: "Health",
    cell: ({ row }) => <HealthCell trade={row.original} />,
  }),
]
