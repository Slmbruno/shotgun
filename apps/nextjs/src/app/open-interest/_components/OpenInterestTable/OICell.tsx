"use client"

import React from "react"

import { useCurrencyFormatter } from "../../../../hooks"

import { OIEntry } from "@shotgun/types/open-interest"
import { ProtocolKeys } from "@shotgun/types/protocols"
import { cn } from "@shotgun/utils"
import { formatPercentage } from "@shotgun/utils/format"

type Props = {
  data: OIEntry
  protocol: ProtocolKeys
}

const OICell = ({ data, protocol }: Props) => {
  const { formatCurrency } = useCurrencyFormatter()

  const openInterest = data.stats[protocol]

  if (!openInterest)
    return (
      <div className={cn("flex size-full items-center justify-end px-3 py-2")}>
        <p className="text-muted-foreground">--/--</p>
      </div>
    )

  const { change_24h, value } = openInterest

  return (
    <div
      className={cn("w-full px-3 py-2 text-end", {
        "bg-[#336D4A]/25": change_24h > 0,
        "bg-[#58DB88]/30": change_24h > 10,
        "bg-[#56FC93]/35": change_24h > 20,
        "bg-[#7B2A2A]/25": change_24h < 0,
        "bg-[#AB3434]/30": change_24h < -10,
        "bg-[#F44747]/35": change_24h < -20,
      })}
    >
      <p className="">{formatCurrency(value, { abbreviate: true })}</p>
      <p
        className={cn("text-xs font-semibold", {
          "text-[#80C69A]": change_24h > 0,
          "text-[#E57070]": change_24h < 0,
          "text-muted-foreground": !change_24h,
        })}
      >
        {formatPercentage(change_24h)}
      </p>
    </div>
  )
}

export default OICell
