"use client"

import { Cell } from "~/components/tableCells"

import { cn } from "@shotgun/utils"

import { useTablesStore } from "~/stores/tableDateFormat"

interface Props {
  market_cap: number
  value: number
  tableId: string
  className?: string
}

const PriceCell = ({ market_cap, value, tableId, className }: Props) => {
  const tableFormats = useTablesStore((s) => s.tableFormats)

  const isToggled = tableFormats[tableId] ?? true

  if (isToggled) {
    return <Cell value={value} colorCoded={false} precision={3} className={cn(className)} />
  }

  return <Cell value={market_cap} colorCoded={false} decimals={2} className={cn(className)} />
}

export default PriceCell
