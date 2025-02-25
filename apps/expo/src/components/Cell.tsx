"use client"

import React from "react"

import { useCurrencyFormatter } from "@shotgun/hooks"

import { cn } from "@shotgun/utils"
import { formatPercentage } from "@shotgun/utils/format"

import { Text } from "./ui/text"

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

  if (!value && value !== 0) {
    return <Text className={cn("text-muted-foreground", className)}>--/--</Text>
  }

  const numberValue = Number(value)

  const stringValue = percentage
    ? formatPercentage(numberValue)
    : formatCurrency(numberValue, {
        decimalPlaces: decimals,
        abbreviate: true,
        precision: precision,
      })

  if (colorCoded)
    return (
      <Text
        className={cn(
          {
            ["text-[#E34F52]"]: numberValue < 0,
            ["text-muted-foreground"]: numberValue === 0,
            ["text-[#60CA8B]"]: numberValue > 0,
          },
          className
        )}
      >
        {stringValue}
      </Text>
    )

  return <Text className={className}>{stringValue}</Text>
}

export default Cell
