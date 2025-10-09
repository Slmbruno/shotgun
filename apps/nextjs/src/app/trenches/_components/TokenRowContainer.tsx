import React, { useMemo } from "react"
import { useRouter } from "next/navigation"

import { Tooltip, TooltipContent, TooltipTrigger } from "~/components/ui/Tooltip"

import { TrenchData } from "@shotgun/types/trenches"
import { CurveStatus } from "@shotgun/types/trending"
import { cn } from "@shotgun/utils"
import { formatPercentage } from "@shotgun/utils/format"

import { getMarketData } from "~/app/trade/spot/utils"

type TokenRowContainerProps = {
  data: TrenchData
  children: React.ReactNode
}

const TokenRowContainer = React.forwardRef<HTMLDivElement, TokenRowContainerProps>(
  ({ data, children }, ref) => {
    const router = useRouter()

    const redirectUrl = `/trade/spot?token=${data.token_address}`

    const marketData = useMemo(() => getMarketData(data.market), [data.market])

    const riskOpacity = useMemo(() => {
      try {
        const riskScore = data.risk.score
        if (riskScore === 0) return 0
        if (riskScore < 3) return 0.03
        if (riskScore < 6) return 0.06
        return 0.1
      } catch {
        console.log("GONNA BREAK CUZ OF THIS TOKEN")
        console.log("GONNA BREAK CUZ OF THIS TOKEN")
        console.log("GONNA BREAK CUZ OF THIS TOKEN")
        console.log(data)
        console.log("")
        console.log("")
        console.log("")
        console.log("")
        console.log("")
        console.log("")
        return 0
      }
    }, [data.risk.score])

    const onMouseUp = (event: React.MouseEvent) => {
      if (event.button === 1) {
        window.open(redirectUrl, "_blank")
      }
    }

    const handleClick = (event: React.MouseEvent) => {
      if (event.ctrlKey || event.metaKey) {
        window.open(redirectUrl, "_blank")
      } else {
        router.push(redirectUrl)
      }
    }

    return (
      <Tooltip>
        <TooltipTrigger asChild>
          <div
            ref={ref}
            onClick={handleClick}
            onMouseUp={onMouseUp}
            className={cn(
              "hover:bg-accent bg-card group relative flex w-full cursor-pointer flex-col gap-2 border-b px-4 pt-3 pb-3 transition-colors"
            )}
            style={{
              backgroundColor:
                data && data.risk && data.risk.score > 0 && data.curve_status === CurveStatus.LATEST
                  ? `rgba(220, 38, 127, ${riskOpacity})`
                  : undefined,
            }}
          >
            {children}
          </div>
        </TooltipTrigger>

        <TooltipContent side="top" className="relative">
          <div
            className="absolute inset-0 rounded-md opacity-40"
            style={{
              background:
                data.curve_status === CurveStatus.GRADUATED
                  ? `linear-gradient(135deg, ${marketData.color.join(", ")})`
                  : marketData.color[0],
            }}
          />
          {data.curve_status !== CurveStatus.GRADUATED ? (
            <p style={{ color: marketData.color[0] }} className="relative z-40">
              Bonding: {formatPercentage(data.curve_percent)}
            </p>
          ) : (
            <p>{marketData.label}</p>
          )}
        </TooltipContent>
      </Tooltip>
    )
  }
)

export default TokenRowContainer
