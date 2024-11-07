"use client"

import React from "react"

import { useCurrencyFormatter } from "../../hooks"

import { Trade } from "../../types"
import { cn } from "../../utils"
import LiquidationBar from "../LiquidationBar"

interface Props {
  data: Trade
  leverage?: boolean
}

const SizeCell = ({ data, leverage = true }: Props) => {
  const { formatCurrency } = useCurrencyFormatter()

  return (
    <div className="flex w-full items-center justify-end gap-1">
      <p>{formatCurrency(data.size, { abbreviate: true })}</p>

      {leverage && <p className="pl-1">{data.leverage.toFixed(1)}x</p>}

      <LiquidationBar data={data} />
    </div>
  )
}

export default SizeCell
