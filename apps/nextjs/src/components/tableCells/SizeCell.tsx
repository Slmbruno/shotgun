"use client"

import React from "react"

import { useCurrencyFormatter } from "@shotgun/hooks"

import { Trade } from "@shotgun/types"

import LiquidationBar from "../LiquidationBar"

interface Props {
  data: Trade
  leverage?: boolean
}

const SizeCell = ({ data, leverage = true }: Props) => {
  const { formatCurrency } = useCurrencyFormatter()

  return (
    <div className="flex h-full w-full items-center justify-end gap-1">
      <p>{formatCurrency(data.size, { abbreviate: true })}</p>

      <div className="mx-1.5 h-2 w-px bg-background-surface3" />

      {leverage && (
        <>
          <p>{data.leverage.toFixed(1)}x</p>
          <div className="mx-1.5 h-2 w-px bg-background-surface3" />
        </>
      )}

      <LiquidationBar data={data} />
    </div>
  )
}

export default SizeCell
