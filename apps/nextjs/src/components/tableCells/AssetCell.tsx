"use client"

import React from "react"

import { Trade } from "@shotgun/types"
import { PerpsProtocolKeys } from "@shotgun/types/protocols"
import { formatAmount } from "@shotgun/utils/format"

import { Image } from "../ui"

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
        <p className="text-base font-medium">{trade.index_token.denom}</p>
        {trade.protocol !== PerpsProtocolKeys.HYPERLIQUID && (
          <p className="text-muted-foreground text-xs">
            {formatAmount(trade.leverage, { decimals: 0 })}x
          </p>
        )}
      </div>
    </div>
  )
}

export default AssetCell
