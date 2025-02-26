"use client"

import { createColumnHelper } from "@tanstack/react-table"
import { ArrowDown, ArrowUp, Circle, Clock, RefreshCcw, Square, X } from "lucide-react"

import { Cell } from "../../../../../components/tableCells"
import Identicon from "~/components/Identicon"
import MinMaxPopver from "~/components/MinMaxPopver"
import CopyButton from "~/components/ui/CopyButton"

import { TradeAction } from "@shotgun/types"
import { getTimeDifference } from "@shotgun/utils"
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
    id: "block_time",
    header: () => <Clock size={12} className="stroke-muted-foreground" />,
    enableSorting: true,
    cell: ({ row }) => <div>{getTimeDifference(row.original.block_time)}</div>,
  }),
  columnHelper.display({
    header: "Action",
    cell: ({ row }) => {
      if (row.original.is_close) {
        return (
          <div className="flex items-center gap-2">
            {row.original.type === "LIQUIDATE" ? (
              <>
                <Square size={12} className="stroke-muted-foreground" />

                <p className="capitalize">{row.original.type.toLowerCase()}</p>
              </>
            ) : row.original.type === "MODIFY_COLLATERAL" ? (
              <>
                <RefreshCcw size={12} className="stroke-muted-foreground" />

                <p className="capitalize">{row.original.type.toLowerCase()}</p>
              </>
            ) : (
              <>
                <X size={12} className="stroke-muted-foreground" />
                <p className="capitalize">Close</p>
              </>
            )}
          </div>
        )
      }

      if (row.original.is_open)
        return (
          <div className="flex items-center gap-2">
            <Circle size={12} className="stroke-muted-foreground" />
            <p className="capitalize">Open</p>
          </div>
        )

      return (
        <div className="flex items-center gap-2">
          {row.original.type === "DECREASE" ? (
            <ArrowDown size={12} className="stroke-[#E9595C]" />
          ) : row.original.type === "INCREASE" ? (
            <ArrowUp size={12} className="stroke-[#60CA8B]" />
          ) : (
            <RefreshCcw size={12} className="stroke-[#777E8C]" />
          )}

          <p className="capitalize">{row.original.type.replaceAll("_", " ").toLowerCase()}</p>
        </div>
      )
    },
  }),
  columnHelper.accessor("collateral_delta", {
    header: () => <MinMaxPopver title="Coll. Delta" />,
    cell: ({ row }) => <p>{formatAmount(row.original.collateral_delta, { signal: true })}</p>,
  }),
  columnHelper.accessor("size_delta", {
    header: () => <MinMaxPopver title="Size Delta" />,
    cell: ({ row }) => <p>{formatAmount(row.original.collateral_delta, { signal: true })}</p>,
  }),
  columnHelper.display({
    header: "Copied By",
    cell: () => <Identicon string="0xfc18a9ca2da118854f47de5d2e70d0c4e6dc19b0" />,
  }),
  columnHelper.accessor("price", {
    header: () => <MinMaxPopver title="Price" />,
    cell: ({ row }) => <Cell value={row.original.price} colorCoded={false} />,
  }),
]
