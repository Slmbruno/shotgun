import React from 'react'

import { useDateFormat } from '../../hooks'

interface Props {
  timestamp: number
}
const DateCell = ({ timestamp }: Props) => {
  const formatDate = useDateFormat()

  return <p className="text-text-secondary">{formatDate(timestamp)}</p>
}

export default DateCell
