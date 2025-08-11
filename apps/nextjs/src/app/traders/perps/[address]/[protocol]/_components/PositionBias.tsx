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
            {
              label: "Long",
              x: hyperliquidData?.bias.longPercentage ?? 0,
              y: hyperliquidData?.bias.longPercentage ?? 0,
            },
            {
              label: "Short",
              x: hyperliquidData?.bias.shortPercentage ?? 0,
              y: hyperliquidData?.bias.shortPercentage ?? 0,
            },
          ]}
          totalValue={
            (hyperliquidData?.bias.longPercentage ?? 0) +
            (hyperliquidData?.bias.shortPercentage ?? 0)
          }
          isLoading={isLoading}
          isLong={
            (hyperliquidData?.bias.longPercentage ?? 0) >
            (hyperliquidData?.bias.shortPercentage ?? 0)
          }
        />
      </CardContent>
    </Card>
  )
}

export default PositionBias
