import React from 'react'
import { Row } from '@tanstack/react-table'

import { useDateFormat } from '../../hooks'

import { Trade } from '../../types'

interface Props {
  timestamp: number
}
const DateCell = ({ timestamp }: Props) => {
  const formatDate = useDateFormat()

  return <p className="text-text-secondary">{formatDate(timestamp)}</p>
}

export default DateCell
