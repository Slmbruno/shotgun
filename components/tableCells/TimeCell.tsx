import React from 'react'

import { useDateFormat, useTimeFormat } from '../../hooks'

const TimeCell = ({ timestamp }: { timestamp: number }) => {
  const formatDate = useDateFormat()
  const formatTime = useTimeFormat()

  return (
    <div>
      <p className="mb-0.5 text-text-secondary">{formatDate(timestamp)}</p>
      <p className="text-xs text-text-muted">{formatTime(timestamp)}</p>
    </div>
  )
}

export default TimeCell
