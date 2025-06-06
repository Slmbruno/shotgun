import { useParams } from "next/navigation"

import { useHyperliquidQuery } from "@shotgun/hooks/perps/hyperliquid"

import { Card, CardContent } from "~/components/Card"

import { perpsApiBaseUrl } from "~/constants"
import BiasChart from "./BiasChart"

const PositionBias = () => {
  const { address } = useParams<{ address: string }>()

  const { data: hyperliquidData, isLoading } = useHyperliquidQuery(perpsApiBaseUrl, address)

  return (
    <Card className="h-[314px]">
      <CardContent className="relative flex h-full flex-col gap-2">
        <div className="flex flex-col gap-1">
          <h1 className="text-center text-base font-medium">Position Bias</h1>
          <p className="text-muted-foreground text-center text-base opacity-60">
            Across {hyperliquidData?.closedOrders.length} Closed Trades
          </p>
        </div>

        <BiasChart
          data={[
            {
              label: "Long",
              x: hyperliquidData?.bias.longPnlPercentage ?? 0,
              y: hyperliquidData?.bias.longPnl ?? 0,
            },
            {
              label: "Short",
              x: hyperliquidData?.bias.shortPnlPercentage ?? 0,
              y: hyperliquidData?.bias.shortPnl ?? 0,
            },
          ]}
          totalValue={(hyperliquidData?.bias.longPnl ?? 0) + (hyperliquidData?.bias.shortPnl ?? 0)}
          isLoading={isLoading}
        />
      </CardContent>
    </Card>
  )
}

export default PositionBias
