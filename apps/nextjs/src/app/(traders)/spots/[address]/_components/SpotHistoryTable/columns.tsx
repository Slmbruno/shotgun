"use client"

import { createColumnHelper } from "@tanstack/react-table"
import { ArrowUpRight, Clock } from "lucide-react"

import { Cell } from "~/components/tableCells"

import { Spot } from "@shotgun/types/spots"
import { formatAmount } from "@shotgun/utils/format"

const columnHelper = createColumnHelper<Spot>()

export const columns = [
  columnHelper.display({
    header: () => <Clock className="size-4" />,
    id: "time",
    enableSorting: true,
    cell: () => <p>3h</p>,
  }),
  columnHelper.display({
    header: "Action",
    cell: () => {
      return (
        <>
          {Math.random() > 0.5 ? (
            <p className="flex w-full shrink-0 items-center justify-between gap-1 rounded-full bg-[#80C69A]/10 px-2 py-0.5 text-xs text-[#80C69A]">
              BUY <ArrowUpRight size={12} className="stroke-[#80C69A]" />
            </p>
          ) : (
            <p className="flex w-full items-center justify-between gap-1 rounded-full bg-[#E57070]/10 px-2 py-0.5 text-xs text-[#E57070]">
              SELL <ArrowUpRight size={12} className="stroke-[#E57070]" />
            </p>
          )}
        </>
      )
    },
  }),
  columnHelper.display({
    header: "Total USD",
    cell: () => <p>{formatAmount(800000, { abbreviate: true })}</p>,
  }),
  columnHelper.display({
    header: "Token Amount",
    cell: () => <p>{formatAmount(800000, { abbreviate: true })}</p>,
  }),
  columnHelper.display({
    header: "Price",
    cell: () => <Cell value={0.023} colorCoded={false} />,
  }),
]
