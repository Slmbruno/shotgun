"use client"

import { createColumnHelper } from "@tanstack/react-table"

import { Cell, DateCell } from "../../../../../components/tableCells"
import { DateHeader } from "~/components/DateHeader"
import Identicon from "~/components/Identicon"
import MinMaxPopver from "~/components/MinMaxPopver"
import { Badge, BadgeProps } from "~/components/ui/Badge"
import CopyButton from "~/components/ui/CopyButton"

import { TradeAction } from "@shotgun/types"
import { cn } from "@shotgun/utils"
import { formatAddress, formatAmount } from "@shotgun/utils/format"

const columnHelper = createColumnHelper<TradeAction>()

// columnHelper.display({
//   header: "Tx",
//   cell: ({ row }) => (
//     <a
//       target="_blank"
//       href={`${PERPS_PROTOCOLS[row.original.protocol].explorer}/tx/${row.original.tx_hash}`}
//     >
//       <SolscanIcon className="fill-foreground-tertiary hover:fill-foreground size-4" />
//     </a>
//   ),
// }),

export const columns = [
  columnHelper.display({
    header: "Trader",
    cell: ({ row }) => (
      <div className="flex items-center gap-3">
        <Identicon string={row.original.wallet_address} size={32} />
        <div>
          <p>{formatAddress(row.original.wallet_address)}</p>
          <div className="flex items-center gap-1">
            <p className="text-foreground-tertiary">{formatAddress(row.original.wallet_address)}</p>
            <CopyButton text={row.original.wallet_address} size={12} />
          </div>
        </div>
      </div>
    ),
  }),
  columnHelper.accessor("block_time", {
    header: () => <DateHeader tableId="trade-actions-table" />,
    enableSorting: true,
    cell: ({ row }) => (
      <DateCell timestamp={row.original.block_time} tableId="trade-actions-table" />
    ),
  }),
  columnHelper.display({
    header: "Action",
    cell: ({ row }) => {
      let label = "Closed"
      let variant: BadgeProps["variant"] = "secondary"

      const isCloseType =
        row.original.type === "LIQUIDATE" || row.original.type === "MODIFY_COLLATERAL"

      const isClosed = row.original.is_close && !isCloseType
      const isOpen = row.original.is_open

      switch (row.original.type) {
        case "DECREASE":
          variant = "destructive"
          label = "Decreased"
          break
        case "MODIFY_COLLATERAL":
          variant = "alert"
          label = "Modified"
          break
        case "LIQUIDATE":
          variant = "destructive"
          label = "Liquidated"
          break
        case "INCREASE":
          variant = "positive"
          label = "Increased"
          break
        default:
          break
      }

      if (isClosed) {
        variant = "secondary"
        label = "Closed"
      } else if (isOpen) {
        variant = "secondary"
        label = "Opened"
      }

      return (
        <Badge
          size="sm"
          variant={variant}
          className={cn("capitalize", {
            "border-destructive border border-dashed": row.original.type === "LIQUIDATE",
          })}
        >
          {label}
        </Badge>
      )
    },
  }),
  columnHelper.accessor("collateral_delta", {
    id: "Coll. Delta",
    enableSorting: false,
    header: () => <MinMaxPopver title="Coll. Delta" />,
    cell: ({ row }) => <p>{formatAmount(row.original.collateral_delta, { signed: true })}</p>,
  }),
  columnHelper.accessor("size_delta", {
    enableSorting: false,
    header: () => <MinMaxPopver title="Size Delta" />,
    cell: ({ row }) => <p>{formatAmount(row.original.size_delta, { signed: true })}</p>,
  }),
  columnHelper.display({
    header: "Copied By",
    cell: () => <Identicon string="0xfc18a9ca2da118854f47de5d2e70d0c4e6dc19b0" />,
  }),
  columnHelper.accessor("price", {
    id: "Price",
    enableSorting: false,
    header: () => <MinMaxPopver title="Price" />,
    cell: ({ row }) => <Cell value={row.original.price} colorCoded={false} />,
  }),
  columnHelper.accessor("fee", {
    id: "Fees",
    enableSorting: false,
    header: () => <MinMaxPopver title="Fees" />,
    cell: ({ row }) => <Cell value={row.original.fee} colorCoded={false} />,
  }),
  columnHelper.accessor("leverage", {
    id: "Lev.",
    enableSorting: false,
    header: () => <MinMaxPopver title="Leverage" />,
    cell: ({ row }) =>
      row.original.leverage ? <p>{formatAmount(row.original.leverage)}x</p> : "-- / --",
  }),
]
