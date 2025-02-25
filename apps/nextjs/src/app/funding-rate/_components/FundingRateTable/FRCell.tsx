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

  if (!percentage)
    return (
      <div className={cn("w-full px-3 py-2 text-end")}>
        <p className="text-muted-foreground">--/--</p>
      </div>
    )

  return (
    <div
      className={cn("w-full px-3 py-2 text-end", {
        "text-muted-foreground": !percentage,
        "bg-[#56FC93]/35": Number(percentage) < 0,
        "bg-[#58DB88]/30": Number(percentage) < -0.01,
        "bg-[#336D4A]/25": Number(percentage) < -0.05,
        "bg-[#7B2A2A]/25": Number(percentage) > 0,
        "bg-[#AB3434]/30": Number(percentage) > 0.01,
        "bg-[#F44747]/35": Number(percentage) > 0.05,
      })}
    >
      <p>{formatPercentage(percentage, { decimals: 4 })}</p>
    </div>
  )
}

export default FRCell
