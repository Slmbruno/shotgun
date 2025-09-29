"use client"

import { Cell } from "~/components/tableCells"

import { cn } from "@shotgun/utils"

import { useTablesStore } from "~/stores/tableDateFormat"
import useSpotTradingStore from "../../useSpotTradingStore"

interface Props {
  value: number
  tableId: string
  className?: string
}

const PriceCell = ({ value, tableId, className }: Props) => {
  const tableFormats = useTablesStore((s) => s.tableFormats)
  const supply = useSpotTradingStore((s) => s.tokenInfo?.pool.supply)

  const isToggled = tableFormats[tableId] ?? true

  if (!isToggled) {
    return <Cell value={value} colorCoded={false} precision={3} className={cn(className)} />
  }

  return (
    <Cell value={value * (supply ?? 0)} colorCoded={false} decimals={2} className={cn(className)} />
  )
}

export default PriceCell
