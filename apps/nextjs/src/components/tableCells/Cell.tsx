"use client"

import React from "react"
import Image from "next/image"

import { useCurrencyFormatter } from "@shotgun/hooks"

import { cn } from "@shotgun/utils"
import { formatPercentage, formatSolAmount } from "@shotgun/utils/format"

interface Props {
  value?: string | number | null
  percentage?: boolean
  className?: string
  colorCoded?: boolean
  decimals?: number
  precision?: number
  signed?: boolean
  currency?: "usd" | "sol"
}

const Cell = ({
  value,
  colorCoded = true,
  percentage = false,
  className = "",
  decimals,
  precision = 2,
  signed = false,
  currency = "usd",
}: Props) => {
  const { formatCurrency } = useCurrencyFormatter()

  if (value !== 0 && !value) {
    return <span className={cn("text-foreground-tertiary", className)}>--/--</span>
  }

  const numberValue = Number(value)

  const formattedVal = percentage
    ? formatPercentage(numberValue, { decimals, abbreviate: true, signed })
    : currency === "sol"
      ? formatSolAmount(numberValue)
      : formatCurrency(numberValue, { decimals, abbreviate: true, precision, signed })

  const content =
    currency === "sol" ? (
      <div className="flex items-center gap-1">
        <span>{formattedVal}</span>
        <Image src="/Solana.svg" alt="SOL" width={16} height={16} />
      </div>
    ) : (
      formattedVal
    )

  if (colorCoded)
    return (
      <span
        className={cn(
          {
            "text-destructive": numberValue < 0,
            "text-foreground-tertiary": numberValue === 0,
            "text-positive": numberValue > 0,
          },
          className
        )}
      >
        {content}
      </span>
    )

  return <span className={className}>{content}</span>
}

export default Cell
