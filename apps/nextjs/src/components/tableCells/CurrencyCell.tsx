"use client"

import React from "react"

import { useCurrencyFormatter } from "@shotgun/hooks"

interface Props {
  vol: number
  orders: number
}

const CurrencyCell = ({ vol, orders }: Props) => {
  const { formatCurrency } = useCurrencyFormatter()

  return (
    <div className="flex flex-col items-end">
      <p>{formatCurrency(vol)}</p>
      <p className="text-foreground-tertiary">{`${orders} Order${orders === 1 ? "" : "s"}`}</p>
    </div>
  )
}

export default CurrencyCell
