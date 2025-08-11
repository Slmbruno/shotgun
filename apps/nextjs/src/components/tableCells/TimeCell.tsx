import React from "react"

import { useDateFormatter, useTimeFormatter } from "@shotgun/hooks"

import { useIsDesktop } from "~/context/ScreenWidthProvider"
import { Separator } from "../ui"

type Props = {
  timestamp: number
}

const TimeCell = ({ timestamp }: Props) => {
  const isDesktop = useIsDesktop()

  const { formatDate } = useDateFormatter()
  const formatTime = useTimeFormatter()

  if (isDesktop)
    return (
      <div>
        <p className="text-foreground-tertiary mb-0.5">{formatDate(timestamp)}</p>
        <p className="text-foreground-tertiary text-xs">{formatTime(timestamp)}</p>
      </div>
    )

  return (
    <div className="flex items-center gap-2">
      <p className="text-foreground-tertiary">{formatDate(timestamp)}</p>

      <Separator orientation="vertical" className="h-3" />

      <p className="text-foreground-tertiary text-xs">{formatTime(timestamp)}</p>
    </div>
  )
}

export default TimeCell
