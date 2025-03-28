"use client"

import React from "react"
import { Row } from "@tanstack/react-table"

import { useCurrencyFormatter } from "@shotgun/hooks"

import { Trade } from "@shotgun/types"
import { cn } from "@shotgun/utils"

import { useIsDesktop } from "~/context/ScreenWidthProvider"
import { Image } from "../ui"
import { Badge } from "../ui/Badge"

interface Props {
  row: Row<Trade>
  denom?: boolean
}

const EntryCell = ({ row, denom = true }: Props) => {
  const isDesktop = useIsDesktop()

  const { formatCurrency } = useCurrencyFormatter()

  return (
    <div className="flex shrink-0 items-center">
      <Badge
        className={cn(
          "mr-2 size-5",
          row.original.is_long ? "bg-[#60CA8B]/10 text-[#60CA8B]" : "bg-[#E9595C]/10 text-[#E9595C]"
        )}
      >
        {isDesktop ? (row.original.is_long ? "L" : "S") : row.original.is_long ? "L" : "S"}
      </Badge>

      <Image
        alt=""
        src={row.original.index_token.image ?? ""}
        className="size-5 shrink-0 rounded-full border border-border"
      />

      {denom && <p className="ml-1">{row.original.index_token.denom}</p>}

      <div className="mx-1.5 h-2 w-px bg-background-surface3" />

      <p>{formatCurrency(row.original.average_price, { abbreviate: true, precision: 2 })}</p>
    </div>
  )
}

export default EntryCell
