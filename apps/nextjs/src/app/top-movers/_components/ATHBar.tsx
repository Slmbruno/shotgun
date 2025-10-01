import React from "react"

import { useCurrencyFormatter } from "@shotgun/hooks"

import { Tooltip, TooltipContent, TooltipTrigger } from "~/components/ui/Tooltip"

import { cn } from "@shotgun/utils"

import ATHSparkler from "./ATHSparkler"

type ATHBarProps = {
  athPercent: number
  athMarketCap: number
}

const ATHBar = ({ athPercent, athMarketCap }: ATHBarProps) => {
  const { formatCurrency } = useCurrencyFormatter()
  const percent = Math.min(100, Math.max(0, athPercent))
  const isGoldenZone = percent > 90
  const isNearAllTimeHigh = percent > 99

  return (
    <div className="relative flex w-full items-center overflow-visible">
      <div className="bg-input relative isolate z-0 mr-3 h-1 flex-1 overflow-visible rounded-full">
        <Tooltip>
          <TooltipTrigger asChild>
            <div
              className={cn(
                "relative h-full overflow-hidden rounded-full",
                "motion-safe:transition-[width] motion-safe:duration-700 motion-safe:ease-out",
                {
                  "bg-primary-green": !isGoldenZone,
                  "bg-[repeating-linear-gradient(45deg,#E2AC4B_0px,#E2AC4B_4px,#E1BA86_4px,#E1BA86_8px,#B27520_8px,#B27520_12px,#E2AC4B_12px)] bg-[length:12px_12px]":
                    isGoldenZone,
                  "animate-[barber-pole-spin_0.1s_linear_infinite]": isNearAllTimeHigh,
                }
              )}
              style={{ width: `${percent}%` }}
            ></div>
          </TooltipTrigger>
          <TooltipContent sideOffset={4}>
            This bar shows the current market cap relative to its all-time high
          </TooltipContent>
        </Tooltip>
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
