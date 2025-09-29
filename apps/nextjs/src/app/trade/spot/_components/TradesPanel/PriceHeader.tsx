"use client"

import { useState } from "react"
import { ArrowLeftRight } from "lucide-react"

import { useTablesStore } from "~/stores/tableDateFormat"

interface Props {
  tableId: string
}

const AmountHeader = ({ tableId }: Props) => {
  const [isSpinning, setIsSpinning] = useState(false)

  const { actions } = useTablesStore()
  const tableFormats = useTablesStore((s) => s.tableFormats)
  const isToggled = tableFormats[tableId] ?? true

  return (
    <div className="flex items-center gap-1">
      <span>{isToggled ? "MCap" : "Price"}</span>
      <button
        onClick={() => {
          setIsSpinning(true)
          actions.toggleFormat(tableId)
          setTimeout(() => setIsSpinning(false), 200)
        }}
      >
        <ArrowLeftRight
          className={`hover:stroke-foreground size-3 scale-x-[-1] ${isSpinning ? "animate-[spin_0.2s_ease-in-out]" : ""}`}
        />
      </button>
    </div>
  )
}
export default AmountHeader
