import React from "react"
import { ArrowUpRight } from "lucide-react"

import { useDateFormatter, useTimeFormatter } from "@shotgun/hooks"

import { PROTOCOLS } from "@shotgun/constants/protocols"
import { TradeAction } from "@shotgun/types"

type Props = {
  action: TradeAction
}

const TransactionCell = ({ action }: Props) => {
  const formatDate = useDateFormatter()
  const formatTime = useTimeFormatter()

  return (
    <a
      href={PROTOCOLS[action.protocol].explorer + action.tx_hash}
      target="_blank"
      rel="noopener noreferrer"
      className="flex items-center gap-0.5 text-[#5689D6] underline"
    >
      {formatDate(action.block_time)}
      {"|"}
      {formatTime(action.block_time, { hour: "numeric", minute: "numeric", hour12: false }).replace(
        ":",
        "h"
      )}
      <ArrowUpRight className="size-3 text-muted-foreground" />
    </a>
  )
}

export default TransactionCell
