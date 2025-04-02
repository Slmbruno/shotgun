import React from "react"

import { FREntry } from "@shotgun/types/funding-rate"
import { ProtocolKeys } from "@shotgun/types/protocols"
import { cn } from "@shotgun/utils"
import { formatPercentage } from "@shotgun/utils/format"

type Props = {
  data: FREntry
  protocol: ProtocolKeys
}

const FRCell = ({ data, protocol }: Props) => {
  const percentage = data.stats[protocol]

  if (!percentage && percentage !== 0)
    return (
      <div className={cn("size-full px-3 py-2 text-end")}>
        <p className="text-muted-foreground">--/--</p>
      </div>
    )

  return (
    <div
      className={cn("size-full px-3 py-2 text-end", {
        "text-muted-foreground": !percentage,
        "bg-[#94EEB9] bg-opacity-[0.02] text-[#94EEB9]": Number(percentage) < 0,
        "bg-[#94EEB9] bg-opacity-[0.04] text-[#94EEB9]": Number(percentage) < -0.01,
        "bg-[#94EEB9] bg-opacity-[0.08] text-[#94EEB9] [text-shadow:0px_0px_6px_#75D99C80]":
          Number(percentage) < -0.05,
        "bg-[#F47180] bg-opacity-[0.02] text-[#F47180]": Number(percentage) > 0,
        "bg-[#F47180] bg-opacity-[0.04] text-[#F47180]": Number(percentage) > 0.01,
        "bg-[#F47180] bg-opacity-[0.08] text-[#F47180] [text-shadow:0px_0px_6px_#EC727E80]":
          Number(percentage) > 0.05,
      })}
    >
      <p>{formatPercentage(percentage, { decimals: 4 })}</p>
    </div>
  )
}

export default FRCell
