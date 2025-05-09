"use client"

import { createColumnHelper } from "@tanstack/react-table"

import { DateHeader } from "~/components/DateHeader"
import MinMaxPopver from "~/components/MinMaxPopver"
import { Cell, DateCell } from "~/components/tableCells"
import { Image } from "~/components/ui"
import { Badge } from "~/components/ui/Badge"

import { TradeActivity } from "@shotgun/types/spot"
import { cn } from "@shotgun/utils"
import { formatAmount } from "@shotgun/utils/format"

const columnHelper = createColumnHelper<TradeActivity>()

export const columns = [
  columnHelper.accessor("block_time", {
    id: "Date",
    header: () => <DateHeader tableId="spot-history-table" />,
    enableSorting: false,
    cell: ({ row }) => (
      <DateCell timestamp={row.original.block_time} tableId="spot-history-table" />
    ),
  }),
  columnHelper.display({
    header: "Action",
    cell: ({ row }) => {
      return (
        <Badge
          className={cn(
            "mr-2 size-5",
            row.original.action_type === "BUY"
              ? "bg-positive/10 text-positive"
              : "bg-destructive/10 text-destructive"
          )}
        >
          {row.original.action_type === "BUY" ? "B" : "S"}
        </Badge>
      )
    },
  }),
  columnHelper.accessor((row) => row.amount * row.price, {
    id: "Total",
    enableSorting: false,
    header: () => <MinMaxPopver title="Total USD" />,
    cell: ({ row }) => (
      <p>{formatAmount(row.original.amount * row.original.price, { abbreviate: true })}</p>
    ),
  }),
  columnHelper.accessor("amount", {
    id: "Amount",
    enableSorting: false,
    header: () => <MinMaxPopver title="Amount" />,
    cell: ({ row }) => <p>{formatAmount(row.original.amount, { abbreviate: true })}</p>,
  }),
  columnHelper.accessor("price", {
    id: "Price",
    enableSorting: false,
    header: () => <MinMaxPopver title="Price" />,
    cell: ({ row }) => <Cell value={row.original.price} colorCoded={false} />,
  }),
  columnHelper.display({
    header: "Tx",
    cell: ({ row }) => (
      <a href={`https://solscan.io/tx/${row.original.transaction_id}`} target="_blank">
        <Image
          src="/Solscan-logo2.svg"
          alt="Solscan"
          width={16}
          height={16}
          className="fill-muted-foreground hover:fill-foreground"
        />
      </a>
    ),
  }),
]
