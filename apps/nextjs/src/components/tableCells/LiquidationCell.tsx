"use client"

import React from "react"
import { Skull } from "lucide-react"

import { useCurrencyFormatter } from "@shotgun/hooks"

import { Trade, TradeStatus } from "@shotgun/types"

import LiquidationBar from "../LiquidationBar"

interface Props {
  data: Trade
}

const LiquidationCell = ({ data }: Props) => {
  const { formatCurrency } = useCurrencyFormatter()

  const isLiquidated = data.status === TradeStatus.LIQUIDATED

  return (
    <div className="flex items-center gap-1">
      <div className="flex items-center justify-end gap-1">
        {isLiquidated && <Skull size={12} className="stroke-destructive" />}
        <p>{formatCurrency(data.liquidation_price)}</p>
      </div>

      <LiquidationBar data={data} />
    </div>
  )
}

export default LiquidationCell
