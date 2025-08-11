"use client"

import { useDateFormatter } from "@shotgun/hooks"

import { useTablesStore } from "~/stores/tableDateFormat"
import { Tooltip, TooltipContent, TooltipTrigger } from "../ui/Tooltip"

interface DateCellProps {
  timestamp: number
  tableId: string
}

const DateCell = ({ timestamp, tableId }: DateCellProps) => {
  const { actions } = useTablesStore()

  const { formatDate } = useDateFormatter()

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <p className="text-foreground-tertiary">{actions.formatDate(timestamp, tableId)}</p>
      </TooltipTrigger>

      <TooltipContent align="start">
        <p>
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

export default DateCell
