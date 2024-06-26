import React from 'react'
import { Row } from '@tanstack/react-table'

import { useDateFormat } from '../../hooks'

import { Trade } from '../../types'

interface Props {
  row: Row<Trade>
}
const DateCell = ({ row }: Props) => {
  const formatDate = useDateFormat()

  return <p className="text-text-secondary">{formatDate(row.original.open_block_time)}</p>
}

export default DateCell
