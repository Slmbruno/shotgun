import React from "react"
import { ArrowUpRight } from "lucide-react"

import { PROTOCOLS } from "../../constants/protocols"
import { useDateFormatter, useTimeFormat } from "../../hooks"
import { TradeAction } from "../../types"

type Props = {
  action: TradeAction
}

const TransactionCell = ({ action }: Props) => {
  const formatDate = useDateFormatter()
  const formatTime = useTimeFormat()

  return (
    <a //TODO : hardcoded protocol
      href={PROTOCOLS.GMX.explorer + action.tx_hash}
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
      <ArrowUpRight className="size-3 text-text-muted" />
    </a>
  )
}

export default TransactionCell
