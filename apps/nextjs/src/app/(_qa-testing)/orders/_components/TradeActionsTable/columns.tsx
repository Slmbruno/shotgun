"use client"

import { createColumnHelper } from "@tanstack/react-table"
import { ArrowDown, ArrowUp, Circle, Clock, RefreshCcw, Square, X } from "lucide-react"

import { Cell } from "../../../../../components/tableCells"

import { TradeAction } from "@shotgun/types"
import { getTimeDifference } from "@shotgun/utils"
import { formatAmount } from "@shotgun/utils/format"

const columnHelper = createColumnHelper<TradeAction>()

export const columns = [
  columnHelper.display({
    id: "block_time",
    header: () => <Clock size={12} className="stroke-text-muted" />,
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
                <Square size={12} className="stroke-text-muted" />

                <p className="capitalize">{row.original.type.toLowerCase()}</p>
              </>
            ) : row.original.type === "MODIFY_COLLATERAL" ? (
              <>
                <RefreshCcw size={12} className="stroke-text-muted" />

                <p className="capitalize">{row.original.type.toLowerCase()}</p>
              </>
            ) : (
              <>
                <X size={12} className="stroke-text-muted" />
                <p className="capitalize">Close</p>
              </>
            )}
          </div>
        )
      }

      if (row.original.is_open)
        return (
          <div className="flex items-center gap-2">
            <Circle size={12} className="stroke-text-muted" />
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
  columnHelper.display({
    header: "Coll. Delta",
    cell: ({ row }) => <p>{formatAmount(row.original.collateral_delta, { signal: true })}</p>,
  }),
  columnHelper.display({
    header: "Size Delta",
    cell: ({ row }) => <p>{formatAmount(row.original.collateral_delta, { signal: true })}</p>,
  }),
  columnHelper.display({
    header: "Market Price",
    cell: ({ row }) => <Cell value={row.original.price} colorCoded={false} />,
  }),
]
