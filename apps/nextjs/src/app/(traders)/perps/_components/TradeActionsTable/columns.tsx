"use client"

import Image from "next/image"
import { createColumnHelper } from "@tanstack/react-table"
import { ArrowBigDown, ArrowBigUp, ArrowRightLeft, Circle, Skull, X } from "lucide-react"

import { Cell, DateCell } from "../../../../../components/tableCells"
import { DateHeader } from "~/components/DateHeader"
import Identicon from "~/components/Identicon"
import MinMaxPopver from "~/components/MinMaxPopver"
import { Badge } from "~/components/ui/Badge"
import CopyButton from "~/components/ui/CopyButton"

import { PROTOCOLS } from "@shotgun/constants/protocols"
import { TradeAction } from "@shotgun/types"
import { cn } from "@shotgun/utils"
import { formatAddress, formatAmount } from "@shotgun/utils/format"

const columnHelper = createColumnHelper<TradeAction>()

export const columns = [
  columnHelper.display({
    header: "Trader",
    cell: ({ row }) => (
      <div className="flex items-center gap-3">
        <Identicon string={row.original.wallet_address} size={32} />
        <div>
          <p>{formatAddress(row.original.wallet_address)}</p>
          <div className="flex items-center gap-1">
            <p className="text-muted-foreground">{formatAddress(row.original.wallet_address)}</p>
            <CopyButton text={row.original.wallet_address} size={12} />
          </div>
        </div>
      </div>
    ),
  }),
  columnHelper.display({
    id: "Date",
    header: () => <DateHeader tableId="trade-actions-table" />,
    enableSorting: true,
    cell: ({ row }) => (
      <DateCell timestamp={row.original.block_time} tableId="trade-actions-table" />
    ),
  }),
  columnHelper.display({
    header: "Action",
    cell: ({ row }) => {
      if (row.original.is_close) {
        return (
          <Badge
            className={cn("gap-0.5", {
              "bg-destructive/10 text-destrbg-destructive": row.original.type === "LIQUIDATE",
              "bg-alert/10 text-alert": row.original.type === "MODIFY_COLLATERAL",
              "bg-foreground/[0.03]":
                row.original.type !== "LIQUIDATE" && row.original.type !== "MODIFY_COLLATERAL",
            })}
          >
            {row.original.type === "LIQUIDATE" ? (
              <>
                <Skull size={12} />
                <p className="capitalize">{row.original.type.toLowerCase()}</p>
              </>
            ) : row.original.type === "MODIFY_COLLATERAL" ? (
              <>
                <ArrowRightLeft size={12} />
                <p className="capitalize">Modified</p>
              </>
            ) : (
              <>
                <X size={12} />
                <p className="capitalize">Close</p>
              </>
            )}
          </Badge>
        )
      }

      if (row.original.is_open)
        return (
          <Badge className="gap-0.5 bg-white/[0.03]">
            <Circle size={12} />
            <p className="capitalize">Open</p>
          </Badge>
        )

      return (
        <Badge
          className={cn("gap-0.5", {
            "bg-destructive/10 text-destructive":
              row.original.type === "DECREASE" || row.original.type === "LIQUIDATE",
            "bg-positive/10 text-positive": row.original.type === "INCREASE",
            "bg-alert/10 text-alert": row.original.type === "MODIFY_COLLATERAL",
          })}
        >
          {row.original.type === "DECREASE" ? (
            <ArrowBigDown size={12} />
          ) : row.original.type === "INCREASE" ? (
            <ArrowBigUp size={12} />
          ) : row.original.type === "LIQUIDATE" ? (
            <Skull size={12} />
          ) : (
            <ArrowRightLeft size={12} />
          )}

          <p className="capitalize">
            {row.original.type === "MODIFY_COLLATERAL"
              ? "Modified"
              : row.original.type.replaceAll("_", " ").toLowerCase()}
          </p>
        </Badge>
      )
    },
  }),
  columnHelper.accessor("collateral_delta", {
    header: () => <MinMaxPopver title="Coll. Delta" />,
    cell: ({ row }) => <p>{formatAmount(row.original.collateral_delta, { signal: true })}</p>,
  }),
  columnHelper.accessor("size_delta", {
    header: () => <MinMaxPopver title="Size Delta" />,
    cell: ({ row }) => <p>{formatAmount(row.original.size_delta, { signal: true })}</p>,
  }),
  columnHelper.display({
    header: "Copied By",
    cell: () => <Identicon string="0xfc18a9ca2da118854f47de5d2e70d0c4e6dc19b0" />,
  }),
  columnHelper.accessor("price", {
    header: () => <MinMaxPopver title="Price" />,
    cell: ({ row }) => <Cell value={row.original.price} colorCoded={false} />,
  }),
  columnHelper.display({
    header: "Tx",
    cell: ({ row }) => (
      <a
        target="_blank"
        href={`${PROTOCOLS[row.original.protocol].explorer}/tx/${row.original.tx_hash}`}
      >
        <Image src="/Solscan-logo.svg" alt="Solscan" width={16} height={16} />
      </a>
    ),
  }),
]
