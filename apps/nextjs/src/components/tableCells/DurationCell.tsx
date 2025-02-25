import React from "react"

interface Props {
  value: number | string | null
}

const DurationCell = ({ value }: Props) => {
  if (value === null) {
    return <p className="text-muted-foreground">--/--</p>
  }

  const numberValue = Number(value)

  const hours = numberValue / 3600

  if (hours >= 24) {
    const days = Math.floor(hours / 24)
    const remainingHours = hours % 24

    return <p>{`${days}d ${remainingHours.toFixed(0)}h`}</p>
  }

  return <p>{`${hours.toFixed(0)}h`}</p>
}

export default DurationCell
