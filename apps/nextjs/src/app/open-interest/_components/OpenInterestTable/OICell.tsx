"use client"

import React from "react"

import { useCurrencyFormatter } from "@shotgun/hooks"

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
        "bg-[#94EEB9] bg-opacity-[0.02] text-[#94EEB9]": change_24h > 0,
        "bg-[#94EEB9] bg-opacity-[0.04] text-[#94EEB9]": change_24h > 10,
        "bg-[#94EEB9] bg-opacity-[0.08] text-[#94EEB9] shadow-[0px_0px_6px_0px_#EC727E80]":
          change_24h > 20,
        "bg-[#F47180] bg-opacity-[0.02] text-[#F47180]": change_24h < 0,
        "bg-[#F47180] bg-opacity-[0.04] text-[#F47180]": change_24h < -10,
        "bg-[#F47180] bg-opacity-[0.08] text-[#F47180] shadow-[0px_0px_6px_0px_#75D99C80]":
          change_24h < -20,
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
{
  /* <div
      className={cn("size-full px-3 py-2 text-end", {
        "text-muted-foreground": !percentage,
        "": Number(percentage) < 0,
        "b": Number(percentage) < -0.01,
        "":
          Number(percentage) < -0.05,
        "": Number(percentage) > 0,
        "": Number(percentage) > 0.01,
        "":
          Number(percentage) > 0.05,
      })}
    > */
}
