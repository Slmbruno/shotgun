"use client"

import React from "react"

import { useCurrencyFormatter, useIsDesktop } from "../../hooks"

import { Trade, TradeStatus } from "../../types"
import { cn } from "../../utils"
import LiquidationBar from "../LiquidationBar"

interface Props {
  data: Trade
}

const SizeCell = ({ data }: Props) => {
  const isDesktop = useIsDesktop()

  const { formatCurrency } = useCurrencyFormatter()

  if (isDesktop)
    return (
      <div className="flex w-full flex-col items-start gap-0.5">
        <div className="flex items-center gap-x-1 divide-x divide-border">
          <p>{formatCurrency(data.size, { abbreviate: true })}</p>
          <p className="pl-1">{data.leverage.toFixed(1)}x</p>

          <div className={cn("h-px w-full bg-background-surface2", data.liquidation_price)} />
        </div>
        <LiquidationBar data={data} />
      </div>
    )

  return (
    <div className="flex w-full flex-col items-end gap-0.5">
      <div className="flex items-center gap-1">
        {/* {data.status === TradeStatus.LIQUIDATED && <Skull size={8} className="stroke-[#E57070]" />} */}
        <p>{formatCurrency(data.size, { abbreviate: true })}</p>
      </div>

      {data.status === TradeStatus.OPEN ? (
        <LiquidationBar data={data} />
      ) : (
        <div className="h-0.5" />
      )}

      <p className="pl-1">{data.leverage.toFixed(1)}x</p>
    </div>
  )
}

export default SizeCell
