import React from "react"

import { useCurrencyFormatter } from "@shotgun/hooks"

import { cn } from "@shotgun/utils"

import ATHSparkler from "./ATHSparkler"

type ATHBarProps = {
  athPercent: number
  athMarketCap: number
}

const ATHBar = ({ athPercent, athMarketCap }: ATHBarProps) => {
  const { formatCurrency } = useCurrencyFormatter()
  const percent = Math.min(100, Math.max(0, athPercent))
  const isNearAllTimeHigh = percent > 99

  return (
    <div className="relative flex w-full items-center overflow-visible">
      <div className="bg-input relative isolate z-0 mr-3 h-1 flex-1 overflow-visible rounded-full">
        <div
          className={cn("relative h-full overflow-hidden rounded-full", {
            "barber-pole-golden": isNearAllTimeHigh,
            "bg-primary-green": !isNearAllTimeHigh && percent > 66,
            "bg-primary-yellow": !isNearAllTimeHigh && percent > 33 && percent <= 66,
            "bg-primary-red": !isNearAllTimeHigh && percent <= 33,
          })}
          style={{
            width: `${percent}%`,
          }}
        ></div>
        {isNearAllTimeHigh && <ATHSparkler percent={percent} />}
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
