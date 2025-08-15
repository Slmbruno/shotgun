"use client"

import React from "react"
import Link from "next/link"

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
        <Link
          onClick={(e) => {
            e.stopPropagation()
          }}
          href={`/trade/perps?asset=${trade.index_token.denom}`}
        >
          <p className="group-hover:underline">{trade.index_token.denom}</p>
        </Link>

        {trade.protocol !== PerpsProtocolKeys.HYPERLIQUID && (
          <p className="text-foreground-secondary text-xs">
            {formatAmount(trade.leverage, { precision: 3 })}x
          </p>
        )}
      </div>
    </div>
  )
}

export default AssetCell
