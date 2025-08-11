"use client"

import React from "react"

import { MarketGlobalStats } from "@shotgun/types"
import { cn } from "@shotgun/utils"
import { formatPercentage } from "@shotgun/utils/format"

import { useIsDesktop } from "~/context/ScreenWidthProvider"

interface Props {
  data: MarketGlobalStats
}

const SentimentCell = ({ data }: Props) => {
  const isDesktop = useIsDesktop()

  const totalCount = data.long_total_count + data.short_total_count

  const longPercentage = (data.long_total_count * 100) / totalCount

  if (isDesktop)
    return (
      <div className="flex w-full flex-col gap-2">
        {longPercentage > 50 ? (
          <p className="text-foreground-tertiary">
            Long <span className="text-foreground">{formatPercentage(longPercentage)}</span>
          </p>
        ) : (
          <p className="text-foreground-tertiary">
            Short <span className="text-foreground">{formatPercentage(100 - longPercentage)}</span>
          </p>
        )}
        <div className="bg-destructive flex h-1 w-full gap-1 rounded-3xl">
          <div
            className={cn("bg-positive h-full rounded-3xl")}
            style={{ width: `${longPercentage}%` }}
          />
        </div>
      </div>
    )

  return (
    <div className="flex w-full flex-col gap-2 text-end">
      <div className="flex items-center justify-between">
        <p>{formatPercentage(longPercentage, { decimals: 0 })}</p>
        <p>{formatPercentage(100 - longPercentage, { decimals: 0 })}</p>
      </div>
      <div className="bg-destructive flex h-0.5 w-full gap-1 rounded-3xl">
        <div
          className={cn("bg-positive h-full rounded-3xl")}
          style={{ width: `${longPercentage}%` }}
        />
      </div>

      <p className="text-foreground-tertiary">{longPercentage > 50 ? "Long" : "Short"}</p>
    </div>
  )
}

export default SentimentCell
