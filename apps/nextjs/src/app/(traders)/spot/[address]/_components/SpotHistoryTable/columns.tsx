"use client"

import { createColumnHelper } from "@tanstack/react-table"
import { ArrowUpRight, Clock } from "lucide-react"

import MinMaxPopver from "~/components/MinMaxPopver"
import { Cell } from "~/components/tableCells"
import { Image } from "~/components/ui"

import { TradeActivity } from "@shotgun/types/spot"
import { getTimeDifference } from "@shotgun/utils"
import { formatAmount } from "@shotgun/utils/format"

const columnHelper = createColumnHelper<TradeActivity>()

export const columns = [
  columnHelper.display({
    header: () => <Clock className="size-4" />,
    id: "time",
    enableSorting: true,
    cell: ({ row }) => <p>{getTimeDifference(row.original.block_time)}</p>,
  }),
  columnHelper.display({
    header: "Action",
    cell: ({ row }) => {
      return (
        <>
          {row.original.action_type === "BUY" ? (
            <a
              href={`https://solscan.io/tx/${row.original.block_number}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex w-full shrink-0 items-center justify-between gap-1 rounded-full bg-[#80C69A]/10 px-2 py-0.5 text-xs text-[#80C69A]"
            >
              BUY <ArrowUpRight size={12} className="stroke-[#80C69A]" />
            </a>
          ) : (
            <a
              href={`https://solscan.io/tx/${row.original.block_number}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex w-full items-center justify-between gap-1 rounded-full bg-[#E57070]/10 px-2 py-0.5 text-xs text-[#E57070]"
            >
              SELL <ArrowUpRight size={12} className="stroke-[#E57070]" />
            </a>
          )}
        </>
      )
    },
  }),
  columnHelper.accessor("amount", {
    header: () => <MinMaxPopver title="Total USD" />,
    cell: ({ row }) => (
      <p>{formatAmount(row.original.amount * row.original.price, { abbreviate: true })}</p>
    ),
  }),
  columnHelper.accessor("amount", {
    header: () => <MinMaxPopver title="Token Amount" />,
    cell: ({ row }) => <p>{formatAmount(row.original.amount, { abbreviate: true })}</p>,
  }),
  columnHelper.accessor("price", {
    header: () => <MinMaxPopver title="Price" />,
    cell: ({ row }) => <Cell value={row.original.price} colorCoded={false} />,
  }),
  columnHelper.display({
    id: "hash",
    cell: ({ row }) => (
      <a href={`https://solscan.io/token/${row.original.token.token_address}`} target="_blank">
        <Image src="/solscan.svg" alt="Solscan" width={16} height={16} />
      </a>
    ),
  }),
]
