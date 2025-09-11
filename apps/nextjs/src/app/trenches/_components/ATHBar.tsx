import React from "react"

import { useCurrencyFormatter } from "@shotgun/hooks"

import { cn } from "@shotgun/utils"

type ATHBarProps = {
  athPercent: number
  athMarketCap: number
}

const ATHBar = ({ athPercent, athMarketCap }: ATHBarProps) => {
  const { formatCurrency } = useCurrencyFormatter()

  return (
    <div className="flex w-full items-center">
      <div className="bg-input mr-3 h-1 flex-1 rounded-full">
        <div
          className={cn("h-full rounded-full", {
            "bg-primary-green": athPercent > 66,
            "bg-primary-yellow": athPercent > 33 && athPercent <= 66,
            "bg-primary-red": athPercent <= 33,
          })}
          style={{
            width: `${athPercent}%`,
          }}
        />
      </div>
      <span className="flex min-w-[80px] items-center justify-end text-xs">
        <span className="text-foreground-tertiary">ATH&nbsp;</span>
        <span className="font-bold">
          {formatCurrency(athMarketCap, {
            abbreviate: true,
          })}
        </span>
      </span>
    </div>
  )
}

export default ATHBar
