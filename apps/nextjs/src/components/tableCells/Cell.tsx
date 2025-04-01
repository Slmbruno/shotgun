"use client"

import React from "react"

import { useCurrencyFormatter } from "@shotgun/hooks"

import { cn } from "@shotgun/utils"
import { formatPercentage } from "@shotgun/utils/format"

interface Props {
  value?: string | number | null
  percentage?: boolean
  className?: string
  colorCoded?: boolean
  decimals?: number
  precision?: number
}

const Cell = ({
  value,
  colorCoded = true,
  percentage = false,
  className = "",
  decimals = 0,
  precision = 2,
}: Props) => {
  const { formatCurrency } = useCurrencyFormatter()

  if (value !== 0 && !value) {
    return <p className={cn("text-muted-foreground", className)}>--/--</p>
  }

  const numberValue = Number(value)

  const formattedVal = percentage
    ? formatPercentage(numberValue, { decimals, abbreviate: true, precision })
    : formatCurrency(numberValue, { decimalPlaces: decimals, abbreviate: true, precision })

  if (colorCoded)
    return (
      <p
        className={cn(
          {
            ["text-[#F47180]"]: numberValue < 0,
            ["text-muted-foreground"]: numberValue === 0,
            ["text-[#94EEB9]"]: numberValue > 0,
          },
          className
        )}
      >
        {formattedVal}
      </p>
    )

  return <p className={className}>{formattedVal}</p>
}

export default Cell
