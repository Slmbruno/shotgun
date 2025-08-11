"use client"

import React from "react"

import { useCurrencyFormatter } from "@shotgun/hooks"

import { Trade } from "@shotgun/types"

import LiquidationBar from "../LiquidationBar"

interface Props {
  trade: Trade
}

const HealthCell = ({ trade }: Props) => {
  const { formatCurrency } = useCurrencyFormatter()
  return (
    <div className="flex w-full items-center justify-between gap-2">
      <div className="text-foreground-tertiary mr-auto text-xs font-medium">
        <p>Curr.Price: {formatCurrency(trade.index_token.price, { precision: 2 })}</p>
        <p>Liq.Price: {formatCurrency(trade.liquidation_price, { precision: 2 })}</p>
      </div>

      <LiquidationBar data={trade} />
    </div>
  )
}

export default HealthCell
