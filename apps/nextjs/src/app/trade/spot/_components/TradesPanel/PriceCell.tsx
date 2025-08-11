"use client"

import { Cell } from "~/components/tableCells"

import { useTablesStore } from "~/stores/tableDateFormat"

interface Props {
  market_cap: number
  value: number
  tableId: string
}

const PriceCell = ({ market_cap, value, tableId }: Props) => {
  const tableFormats = useTablesStore((s) => s.tableFormats)

  const isToggled = tableFormats[tableId] ?? true

  if (isToggled) {
    return (
      <Cell value={value} colorCoded={false} precision={3} className="text-foreground-tertiary" />
    )
  }

  return (
    <Cell value={market_cap} colorCoded={false} decimals={2} className="text-foreground-tertiary" />
  )
}

export default PriceCell
