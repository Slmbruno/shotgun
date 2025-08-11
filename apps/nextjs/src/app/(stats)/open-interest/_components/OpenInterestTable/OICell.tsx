"use client"

import React from "react"

import { useCurrencyFormatter } from "@shotgun/hooks"

import { OIEntry } from "@shotgun/types/open-interest"
import { PerpsProtocolKeys } from "@shotgun/types/protocols"
import { cn } from "@shotgun/utils"
import { formatPercentage } from "@shotgun/utils/format"

type Props = {
  data: OIEntry
  protocol: PerpsProtocolKeys
}

const OICell = ({ data, protocol }: Props) => {
  const { formatCurrency } = useCurrencyFormatter()

  const openInterest = data.stats[protocol]

  if (!openInterest)
    return (
      <div className={cn("flex size-full items-center justify-end px-3 py-2")}>
        <p className="text-foreground-tertiary">--/--</p>
      </div>
    )

  const { change_24h, value } = openInterest

  return (
    <div
      className={cn("size-full px-3 py-2 text-end", {
        "bg-positive/[0.02]": change_24h > 0,
        "bg-positive/[0.04]": change_24h > 10,
        "bg-positive/[0.08]": change_24h > 30,
        "bg-destructive/[0.02]": change_24h < 0,
        "bg-destructive/[0.04]": change_24h < -10,
        "bg-destructive/[0.08]": change_24h < -30,
      })}
    >
      <p>{formatCurrency(value, { abbreviate: true })}</p>
      <p
        className={cn("text-xs font-semibold", {
          "text-foreground-tertiary": !change_24h,
          "text-positive-foreground": change_24h > 0,
          "text-destructive-foreground": change_24h < 0,
          "[text-shadow:0px_0px_6px_#EC727E80]": change_24h < -30,
          "[text-shadow:0px_0px_6px_#75D99C80]": change_24h > 30,
        })}
      >
        {formatPercentage(change_24h)}
      </p>
    </div>
  )
}

export default OICell
