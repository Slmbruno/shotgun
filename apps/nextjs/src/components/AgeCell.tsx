"use client"

import { useState } from "react"
import { RefreshCw } from "lucide-react"

import { useDateFormatter } from "@shotgun/hooks"

import { useTablesStore } from "~/stores/tableDateFormat"
import { Tooltip, TooltipContent, TooltipTrigger } from "./ui/Tooltip"

interface Props {
  tableId: string
}

export const AgeHeader = ({ tableId }: Props) => {
  const [isSpinning, setIsSpinning] = useState(false)

  const { actions } = useTablesStore()

  return (
    <div className="mr-2 flex items-center gap-1">
      <span>Age</span>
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

interface AgeCellProps {
  timestamp: number
  tableId: string
  txURL?: string
}

export const AgeCell = ({ timestamp, tableId, txURL }: AgeCellProps) => {
  const { actions } = useTablesStore()

  const { formatDate } = useDateFormatter()

  return (
    <Tooltip>
      <TooltipTrigger
        className="hover:underline"
        onClick={(e) => {
          e.stopPropagation()
          if (!txURL) return
          window.open(txURL, "_blank")
        }}
      >
        <p className="text-foreground-tertiary hover:text-foreground">
          {actions.formatDate(timestamp, tableId)}
        </p>
      </TooltipTrigger>
      <TooltipContent className="flex flex-col items-center">
        {txURL ? "Open in Solscan" : ""}
        <p className="text-foreground-tertiary">
          {formatDate(timestamp, {
            year: "numeric",
            day: "2-digit",
            month: "short",
            hour: "2-digit",
            minute: "2-digit",
            second: "2-digit",
            hour12: false,
          })}
        </p>
      </TooltipContent>
    </Tooltip>
  )
}
