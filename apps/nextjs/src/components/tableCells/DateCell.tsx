import React from "react"

import { useDateFormatter } from "@shotgun/hooks"

interface Props {
  timestamp: number
}

const DateCell = ({ timestamp }: Props) => {
  const formatDate = useDateFormatter()

  return (
    <p className="text-muted-foreground">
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
  )
}

export default DateCell
