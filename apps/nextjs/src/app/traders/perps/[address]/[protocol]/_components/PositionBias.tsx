import { useMemo } from "react"
import { useParams } from "next/navigation"

import { useHyperliquidQuery } from "@shotgun/hooks/perps/hyperliquid"

import { Card, CardContent } from "~/components/Card"

import { PerpsProtocolKeys } from "@shotgun/types/protocols"

import { perpsApiBaseUrl } from "~/constants"
import BiasChart from "./BiasChart"

const PositionBias = () => {
  const { address } = useParams<{ address: string }>()

  const { data: hyperliquidData, isLoading } = useHyperliquidQuery(
    perpsApiBaseUrl,
    address,
    PerpsProtocolKeys.HYPERLIQUID
  )

  const { longPercent, shortPercent } = useMemo(() => {
    return {
      longPercent: hyperliquidData?.bias.longPercentage ?? 0,
      shortPercent: hyperliquidData?.bias.shortPercentage ?? 0,
    }
  }, [hyperliquidData])

  return (
    <Card className="h-[314px]">
      <CardContent className="relative flex h-full flex-col gap-2">
        <div className="flex flex-col gap-1">
          <h1 className="text-center text-base font-medium">Position Bias</h1>
          <p className="text-foreground-tertiary text-center text-base opacity-60">
            Across {hyperliquidData?.trades.closed.length} Closed Trades
          </p>
        </div>

        <BiasChart
          data={[
            { label: "Long", x: longPercent, y: longPercent },
            { label: "Short", x: shortPercent, y: shortPercent },
          ]}
          totalValue={longPercent + shortPercent}
          isLoading={isLoading}
        />
      </CardContent>
    </Card>
  )
}

export default PositionBias
