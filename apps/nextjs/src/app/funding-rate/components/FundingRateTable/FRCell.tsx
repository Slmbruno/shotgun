import React from "react"

import { FREntry } from "../../hooks/useFRQuery"

import { ProtocolKeys } from "../../../../constants/protocols"
import { cn } from "../../../../utils"
import { formatPercentage } from "../../../../utils/format"

type Props = {
  data: FREntry
  protocol: ProtocolKeys
}

const FRCell = ({ data, protocol }: Props) => {
  const percentage = data.stats[protocol]

  if (!percentage)
    return (
      <div className={cn("w-full px-3 py-2 text-end")}>
        <p className="text-text-muted">--/--</p>
      </div>
    )

  return (
    <div
      className={cn("w-full px-3 py-2 text-end", {
        "text-text-muted": !percentage,
        "bg-[#56FC93] bg-opacity-35": Number(percentage) < 0,
        "bg-[#58DB88] bg-opacity-30": Number(percentage) < -0.01,
        "bg-[#336D4A] bg-opacity-25": Number(percentage) < -0.05,
        "bg-[#7B2A2A] bg-opacity-25": Number(percentage) > 0,
        "bg-[#AB3434] bg-opacity-30": Number(percentage) > 0.01,
        "bg-[#F44747] bg-opacity-35": Number(percentage) > 0.05,
      })}
    >
      <p>{formatPercentage(percentage, { decimals: 4 })}</p>
    </div>
  )
}

export default FRCell
