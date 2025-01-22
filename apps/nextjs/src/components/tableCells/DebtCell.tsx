import React from "react"
import { Row } from "@tanstack/react-table"

import { useCurrencyFormatter, useIsDesktop } from "../../hooks"

import { Trade } from "@shotgun/types"

import { DebtIcon } from "../Icons"

interface Props {
  row: Row<Trade>
}

const DebtCell = ({ row }: Props) => {
  const { formatCurrency } = useCurrencyFormatter()

  const isDesktop = useIsDesktop()

  if (isDesktop) {
    return (
      <div className="flex items-center gap-x-1 divide-x divide-border">
        <p>{formatCurrency(row.original.collateral, { abbreviate: true })}</p>
        <p className="pl-1">{row.original.leverage.toFixed(1)}x</p>
        <div className="flex items-center gap-1 pl-1">
          <DebtIcon className="shrink-0" />
          <p>{formatCurrency(row.original.size, { abbreviate: true })}</p>
        </div>
      </div>
    )
  }

  return (
    <div className="flex flex-col items-end">
      <p>{formatCurrency(row.original.size)}</p>
      <p className="pl-1">{row.original.leverage.toFixed(1)}x</p>
    </div>
  )
}

export default DebtCell
