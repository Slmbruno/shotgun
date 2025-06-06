import React, { useMemo, useState } from "react"

import { useCurrencyFormatter } from "@shotgun/hooks"
import { useHyperliquidQuery } from "@shotgun/hooks/perps/hyperliquid"

import { Card, CardContent } from "~/components/Card"
import { Image } from "~/components/ui"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "~/components/ui/Select"

import { cn } from "@shotgun/utils"

import { perpsApiBaseUrl } from "~/constants"

type Props = {
  traderAddress: string
}

const TopTradedAssets = ({ traderAddress }: Props) => {
  const [sortBy, setSortBy] = useState<"trades" | "pnl">("trades")

  const { formatCurrency } = useCurrencyFormatter()

  const { data: hyperliquidData } = useHyperliquidQuery(perpsApiBaseUrl, traderAddress)

  const data = useMemo(() => {
    return Object.entries(hyperliquidData?.topAssets ?? {})
      .map(([asset, value]) => ({
        asset,
        value,
      }))
      .sort((a, b) => {
        if (sortBy === "trades") {
          return b.value.Number_of_Trades - a.value.Number_of_Trades
        }

        return b.value.Net_PnL - a.value.Net_PnL
      })
      .slice(0, 5)
  }, [hyperliquidData?.topAssets, sortBy])

  return (
    <Card className="size-full h-[314px]">
      <CardContent className="flex size-full flex-col">
        <div className="mb-3 flex items-center justify-between gap-1">
          <h1 className="text-center text-base font-medium">Top Traded Assets</h1>
          <Select
            defaultValue="trades"
            onValueChange={(value) => setSortBy(value as "trades" | "pnl")}
          >
            <SelectTrigger>
              <SelectValue placeholder="Select a time period" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="trades">Trades</SelectItem>
              <SelectItem value="pnl">PnL</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="flex flex-col gap-5">
          {data.map(({ asset, value }, index) => {
            const val = sortBy === "trades" ? value.Number_of_Trades : value.Net_PnL

            const displayValue =
              sortBy === "trades"
                ? value.Number_of_Trades
                : formatCurrency(value.Net_PnL, { decimals: 0 })

            const totalValue =
              sortBy === "trades"
                ? (data[0]?.value.Number_of_Trades ?? 0)
                : (data[0]?.value.Net_PnL ?? 0)

            const widthPercentage = (val / totalValue) * 100

            return (
              <div key={index} className="flex flex-col gap-1.5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1">
                    {index === 0 && (
                      <Image
                        src={undefined}
                        alt="Bull"
                        width={20}
                        height={20}
                        className="border-border size-5 rounded-full border"
                      />
                    )}
                    <p
                      className={cn(
                        "capitalize",
                        index === 0 ? "text-xl font-semibold" : "text-muted-foreground font-medium"
                      )}
                    >
                      {asset}
                    </p>
                  </div>

                  <p
                    className={cn(
                      "",
                      index === 0
                        ? "text-base font-semibold"
                        : "text-muted-foreground text-xs font-medium"
                    )}
                  >
                    {displayValue} {sortBy === "trades" ? "Trades" : ""}
                  </p>
                </div>

                <div className="bg-input flex h-0.5 w-full shrink-0 rounded-full">
                  <div
                    className={cn(
                      "h-full rounded-l-full",
                      index === 0 ? "bg-primary" : "bg-muted-foreground"
                    )}
                    style={{ width: `${widthPercentage}%` }}
                  />
                </div>
              </div>
            )
          })}
        </div>
      </CardContent>
    </Card>
  )
}

export default TopTradedAssets
