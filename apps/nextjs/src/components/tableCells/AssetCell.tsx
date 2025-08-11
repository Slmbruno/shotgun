"use client"

import React from "react"
import Link from "next/link"
import { ArrowUpRight } from "lucide-react"

import { Trade } from "@shotgun/types"
import { PerpsProtocolKeys } from "@shotgun/types/protocols"
import { formatAmount } from "@shotgun/utils/format"

import { Image } from "../ui"
import { Tooltip, TooltipContent, TooltipTrigger } from "../ui/Tooltip"

interface Props {
  trade: Trade
}

const AssetCell = ({ trade }: Props) => {
  return (
    <div className="flex shrink-0 items-center gap-2">
      <Image
        alt=""
        src={trade.index_token.image ?? undefined}
        className="size-7 shrink-0 rounded-full"
      />

      <div>
        <div className="flex items-center gap-1">
          <p className="text-base font-medium">{trade.index_token.denom}</p>

          <Tooltip>
            <TooltipTrigger asChild>
              <Link
                onClick={(e) => {
                  e.stopPropagation()
                }}
                href={`/trade/perps?asset=${trade.index_token.denom}`}
              >
                <ArrowUpRight
                  size={16}
                  className="stroke-foreground-tertiary hover:stroke-foreground"
                />
              </Link>
            </TooltipTrigger>
            <TooltipContent>Go to the Trading Terminal Page</TooltipContent>
          </Tooltip>
        </div>

        {trade.protocol !== PerpsProtocolKeys.HYPERLIQUID && (
          <p className="text-foreground-tertiary text-xs">
            {formatAmount(trade.leverage, { precision: 3 })}x
          </p>
        )}
      </div>
    </div>
  )
}

export default AssetCell
