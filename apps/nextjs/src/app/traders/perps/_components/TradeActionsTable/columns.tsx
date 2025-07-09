"use client"

import Image from "next/image"
import { createColumnHelper } from "@tanstack/react-table"
import { ArrowBigDown, ArrowBigUp, ArrowRightLeft, Circle, CircleOff, Skull } from "lucide-react"

import { Cell, DateCell } from "../../../../../components/tableCells"
import { DateHeader } from "~/components/DateHeader"
import Identicon from "~/components/Identicon"
import MinMaxPopver from "~/components/MinMaxPopver"
import { Badge } from "~/components/ui/Badge"
import CopyButton from "~/components/ui/CopyButton"

import { PERPS_PROTOCOLS } from "@shotgun/constants/protocols"
import { TradeAction } from "@shotgun/types"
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
  columnHelper.accessor("block_time", {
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
            size="sm"
            variant={
              row.original.type === "LIQUIDATE"
                ? "destructive"
                : row.original.type === "MODIFY_COLLATERAL"
                  ? "alert"
                  : "secondary"
            }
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
                <CircleOff size={12} />
                <p className="capitalize">Close</p>
              </>
            )}
          </Badge>
        )
      }

      if (row.original.is_open)
        return (
          <Badge size="sm" variant="secondary">
            <Circle size={12} />
            <p className="capitalize">Open</p>
          </Badge>
        )

      return (
        <Badge
          size="sm"
          variant={
            row.original.type === "DECREASE" || row.original.type === "LIQUIDATE"
              ? "destructive"
              : row.original.type === "INCREASE"
                ? "positive"
                : "alert"
          }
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
    id: "Coll. Delta",
    enableSorting: false,
    header: () => <MinMaxPopver title="Coll. Delta" />,
    cell: ({ row }) => <p>{formatAmount(row.original.collateral_delta, { signal: true })}</p>,
  }),
  columnHelper.accessor("size_delta", {
    enableSorting: false,
    header: () => <MinMaxPopver title="Size Delta" />,
    cell: ({ row }) => <p>{formatAmount(row.original.size_delta, { signal: true })}</p>,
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
    id: "Leverage",
    enableSorting: false,
    header: () => <MinMaxPopver title="Leverage" />,
    cell: ({ row }) =>
      row.original.leverage ? <p>{formatAmount(row.original.leverage)}x</p> : "-- / --",
  }),
  columnHelper.display({
    header: "Tx",
    cell: ({ row }) => (
      <a
        target="_blank"
        href={`${PERPS_PROTOCOLS[row.original.protocol].explorer}/tx/${row.original.tx_hash}`}
      >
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
