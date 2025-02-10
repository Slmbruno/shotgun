import React from "react"

import { useDateFormatter } from "@shotgun/hooks"

interface Props {
  timestamp: number
}
const DateCell = ({ timestamp }: Props) => {
  const formatDate = useDateFormatter()

  return <p className="text-text-secondary">{formatDate(timestamp)}</p>
}

export default DateCell
