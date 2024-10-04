import React from 'react'
import { ArrowUpRight } from 'lucide-react'

import { useDateFormatter, useTimeFormat } from '../../hooks'

import { Separator } from '../ui'
import { TradeAction } from '../../types'
import { PROTOCOLS } from '../../constants/protocols'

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
      className="flex items-center gap-2"
    >
      <p className="text-text-secondary">{formatDate(action.block_time)}</p>

      <Separator orientation="vertical" className="h-3" />

      <p className="text-xs text-text-secondary">{formatTime(action.block_time)}</p>

      <ArrowUpRight className="size-3 text-text-muted" />
    </a>
  )
}

export default TransactionCell
