"use client"

import Image from "next/image"

import { Cell } from "~/components/tableCells"

import { cn } from "@shotgun/utils"
import { formatAmount } from "@shotgun/utils/format"

import { useTablesStore } from "~/stores/tableDateFormat"

interface Props {
  amount: number
  value: number
  tableId: string
  type: "buy" | "sell"
  isSol?: boolean
}

const AmountCell = ({ amount, value, tableId, type, isSol = true }: Props) => {
  const tableFormats = useTablesStore((s) => s.tableFormats)

  const isToggled = tableFormats[tableId] ?? true

  if (isToggled) {
    return (
      <Cell
        value={value}
        precision={4}
        className={cn(type === "buy" ? "text-positive" : "text-destructive")}
      />
    )
  }

  return (
    <div className="flex items-center gap-1">
      {isSol && (
        <Image
          src="/Solana.svg"
          alt="solana"
          width={12}
          height={12}
          className="size-3 opacity-60"
        />
      )}
      <p className={cn(type === "buy" ? "text-positive" : "text-destructive")}>
        {formatAmount(amount, { precision: 3, abbreviate: true })}
      </p>
    </div>
  )
}

export default AmountCell
