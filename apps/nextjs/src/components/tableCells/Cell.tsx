"use client"

import React from "react"

import { useCurrencyFormatter } from "../../hooks"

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
    return <p className={cn("text-text-muted", className)}>--/--</p>
  }

  const numberValue = Number(value)

  const formatedVal = percentage
    ? formatPercentage(numberValue)
    : formatCurrency(numberValue, { decimalPlaces: decimals, abbreviate: true, precision })

  if (colorCoded)
    return (
      <p
        className={cn(
          {
            ["text-[#E34F52]"]: numberValue < 0,
            ["text-text-muted"]: numberValue === 0,
            ["text-[#60CA8B]"]: numberValue > 0,
          },
          className
        )}
      >
        {formatedVal}
      </p>
    )

  return <p className={className}>{formatedVal}</p>
}

export default Cell
