import React from "react"

import { useDateFormatter, useTimeFormatter } from "@shotgun/hooks"

import { useIsDesktop } from "~/context/ScreenWidthProvider"
import { Separator } from "../ui"

type Props = {
  timestamp: number
}

const TimeCell = ({ timestamp }: Props) => {
  const isDesktop = useIsDesktop()

  const formatDate = useDateFormatter()
  const formatTime = useTimeFormatter()

  if (isDesktop)
    return (
      <div>
        <p className="mb-0.5 text-muted-foreground">{formatDate(timestamp)}</p>
        <p className="text-xs text-muted-foreground">{formatTime(timestamp)}</p>
      </div>
    )

  return (
    <div className="flex items-center gap-2">
      <p className="text-muted-foreground">{formatDate(timestamp)}</p>

      <Separator orientation="vertical" className="h-3" />

      <p className="text-xs text-muted-foreground">{formatTime(timestamp)}</p>
    </div>
  )
}

export default TimeCell
