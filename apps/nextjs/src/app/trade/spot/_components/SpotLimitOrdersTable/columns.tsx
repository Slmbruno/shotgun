import { createColumnHelper } from "@tanstack/react-table"

import { AgeCell, AgeHeader } from "~/components/AgeCell"
import Identicon from "~/components/Identicon"
import { Image } from "~/components/ui"
import { Badge } from "~/components/ui/Badge"

import { OrderType } from "@shotgun/types/execution"
import { SOLANA_DECIMALS } from "@shotgun/types/solana"
import { formatAmount } from "@shotgun/utils/format"

import CancelSpotOrderButton from "./CancelSpotOrderButton"
import { LimitOrderRowData } from "./types"

const columnHelper = createColumnHelper<LimitOrderRowData>()

const emptyCell = (
  <div className="flex items-center gap-x-2">
    <div className="size-7" />
    <div className="text-foreground-secondary font-medium">--</div>
  </div>
)

export const columns = [
  columnHelper.display({
    id: "icon",
    header: () => null,
    enableSorting: false,
    cell: ({ row }) => <Identicon string={row.original.wallet_address} size={12} simple />,
    meta: { flex: 0.3, align: "start" },
  }),

  columnHelper.accessor("created_timestamp", {
    id: "age",
    header: () => <AgeHeader tableId="limit-orders-table" />,
    enableSorting: true,
    cell: ({ row }) => (
      <AgeCell timestamp={row.original.created_timestamp} tableId="limit-orders-table" />
    ),
    meta: { flex: 0.6, align: "end" },
  }),

  columnHelper.accessor("asset", {
    id: "asset",
    header: "Asset",
    cell: ({ row }) => {
      if (!row.original.asset) return emptyCell
      return (
        <div className="flex items-center gap-x-2">
          <Image src={row.original.asset.image} className="size-7" />
          <div className="text-foreground-secondary font-medium group-hover:underline">
            {row.original.asset.denom}
          </div>
        </div>
      )
    },
    meta: { flex: 1.4, align: "start" },
  }),

  columnHelper.display({
    id: "type",
    header: "Type",
    cell: ({ row }) => (
      <Badge
        className="inline-flex font-semibold uppercase"
        variant={row.original.type === OrderType.BUY ? "positive" : "destructive"}
      >
        {row.original.type === OrderType.BUY ? "Buy" : "Sell"}
      </Badge>
    ),
    meta: { flex: 0.7, align: "end" },
  }),

  columnHelper.display({
    id: "size",
    header: "Size",
    cell: ({ row }) => {
      if (!row.original.asset?.decimals) return emptyCell

      const decimals =
        row.original.type === OrderType.BUY ? SOLANA_DECIMALS : row.original.asset.decimals

      const parsed = Number(row.original.amount) / 10 ** decimals

      return (
        <div>
          {formatAmount(parsed, { precision: 2 })}{" "}
          {row.original.type === OrderType.BUY ? "SOL" : row.original.asset.denom}
        </div>
      )
    },
    meta: { flex: 1, align: "end" },
  }),

  columnHelper.display({
    id: "price",
    header: "Price",
    cell: ({ row }) => {
      return (
        <div>
          {formatAmount(row.original.price, { precision: 2 })}
          {"$"}
        </div>
      )
    },
    meta: { flex: 1, align: "end" },
  }),

  columnHelper.display({
    id: "cancel",
    header: "Cancel",
    cell: ({ row }) => <CancelSpotOrderButton orderID={row.original.order_id} />,
    meta: { flex: 0.6, align: "end" },
  }),
]
