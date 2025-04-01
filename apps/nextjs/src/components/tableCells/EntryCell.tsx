"use client"

import React from "react"

import { useCurrencyFormatter } from "@shotgun/hooks"

import { Trade } from "@shotgun/types"
import { cn } from "@shotgun/utils"

import { useIsDesktop } from "~/context/ScreenWidthProvider"
import { Image } from "../ui"
import { Badge } from "../ui/Badge"

interface Props {
  trade: Trade
  denom?: boolean
}

const EntryCell = ({ trade, denom = true }: Props) => {
  const isDesktop = useIsDesktop()

  const { formatCurrency } = useCurrencyFormatter()

  return (
    <div className="flex shrink-0 items-center">
      <Badge
        className={cn(
          "mr-2 size-5",
          trade.is_long ? "bg-[#60CA8B]/10 text-[#60CA8B]" : "bg-[#E9595C]/10 text-[#E9595C]"
        )}
      >
        {isDesktop ? (trade.is_long ? "L" : "S") : trade.is_long ? "L" : "S"}
      </Badge>

      <Image
        alt=""
        src={trade.index_token.image ?? undefined}
        className="size-5 shrink-0 rounded-full border border-border"
      />

      {denom && <p className="ml-1">{trade.index_token.denom}</p>}

      <div className="bg-background-surface3 mx-1.5 h-2 w-px" />

      <p>{formatCurrency(trade.average_price, { abbreviate: true, precision: 2 })}</p>
    </div>
  )
}

export default EntryCell
