"use client"

import { useState } from "react"
import { RefreshCw } from "lucide-react"

import { useTablesStore } from "~/stores/tableDateFormat"

interface Props {
  tableId: string
}

export const DateHeader = ({ tableId }: Props) => {
  const [isSpinning, setIsSpinning] = useState(false)

  const { actions } = useTablesStore()

  return (
    <div className="flex items-center gap-2">
      <span>Date</span>
      <button
        onClick={() => {
          setIsSpinning(true)
          actions.toggleFormat(tableId)
          setTimeout(() => setIsSpinning(false), 200)
        }}
      >
        <RefreshCw
          className={`size-3 hover:stroke-foreground ${isSpinning ? "animate-[spin_0.2s_ease-in-out]" : ""}`}
        />
      </button>
    </div>
  )
}
