"use client"

import { useState } from "react"
import { RefreshCw } from "lucide-react"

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
    <div className="mr-2 flex items-center gap-1">
      <span>{isToggled ? "USD" : "SOL"} Amount</span>
      <button
        onClick={() => {
          setIsSpinning(true)
          actions.toggleFormat(tableId)
          setTimeout(() => setIsSpinning(false), 200)
        }}
      >
        <RefreshCw
          className={`hover:stroke-foreground size-3 ${isSpinning ? "animate-[spin_0.2s_ease-in-out]" : ""}`}
        />
      </button>
    </div>
  )
}
export default AmountHeader
