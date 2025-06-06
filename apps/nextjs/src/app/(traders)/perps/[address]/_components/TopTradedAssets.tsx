import React, { useMemo, useState } from "react"

import usePerpTraderParams from "../_hooks/usePerpTraderParams"
import { useCurrencyFormatter } from "@shotgun/hooks"
import { useTokenPerformanceQuery } from "@shotgun/hooks/perps"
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

import { SortDir } from "@shotgun/types"
import { TokenPerformance } from "@shotgun/types/perps"
import { ProtocolKeys } from "@shotgun/types/protocols"
import { cn } from "@shotgun/utils"

import { perpsApiBaseUrl } from "~/constants"

type Props = {
  traderAddress: string
}

const TopTradedAssets = ({ traderAddress }: Props) => {
  const [{ protocol }] = usePerpTraderParams()
  const [sortBy, setSortBy] = useState<"trade_count" | "pnl">("trade_count")

  const { formatCurrency } = useCurrencyFormatter()

  const { data: hyperliquidData } = useHyperliquidQuery(perpsApiBaseUrl, traderAddress)
  const { data: tokenPerformanceData } = useTokenPerformanceQuery(perpsApiBaseUrl, {
    protocol,
    sort_by: sortBy,
    sort_direction: SortDir.DESC,
    limit: 5,
    address: traderAddress,
  })

  const data = useMemo<TokenPerformance[]>(() => {
    if (protocol === ProtocolKeys.HYPERLIQUID) {
      return Object.entries(hyperliquidData?.topAssets ?? {})
        .map(([asset, value]) => ({
          asset,
          value,
        }))
        .sort((a, b) => {
          if (sortBy === "trade_count") {
            return b.value.Number_of_Trades - a.value.Number_of_Trades
          }

          return b.value.Net_PnL - a.value.Net_PnL
        })
        .slice(0, 5)
        .map(({ asset, value }) => ({
          protocol: ProtocolKeys.HYPERLIQUID,
          wallet_address: traderAddress,
          token_denom: asset,
          pnl: value.Net_PnL,
          roi: 0,
          avg_volume: 0,
          avg_leverage: 0,
          trade_count: value.Number_of_Trades,
        }))
    }

    return tokenPerformanceData ?? []
  }, [protocol, tokenPerformanceData, hyperliquidData?.topAssets, sortBy, traderAddress])

  return (
    <Card className="size-full h-[314px]">
      <CardContent className="flex size-full flex-col">
        <div className="mb-3 flex items-center justify-between gap-1">
          <h1 className="text-center text-base font-medium">Top Traded Assets</h1>
          <Select
            defaultValue="trade_count"
            onValueChange={(value) => setSortBy(value as "trade_count" | "pnl")}
          >
            <SelectTrigger>
              <SelectValue placeholder="Select a time period" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="trade_count">Trades</SelectItem>
              <SelectItem value="pnl">PnL</SelectItem>
              {protocol !== ProtocolKeys.HYPERLIQUID && (
                <>
                  <SelectItem value="roi">ROI</SelectItem>
                  <SelectItem value="avg_volume">Avg Volume</SelectItem>
                  <SelectItem value="avg_leverage">Avg Leverage</SelectItem>
                </>
              )}
            </SelectContent>
          </Select>
        </div>

        <div className="flex flex-col gap-5">
          {data.map(({ token_denom, pnl, trade_count }, index) => {
            const val = sortBy === "trade_count" ? trade_count : pnl

            const displayValue =
              sortBy === "trade_count" ? trade_count : formatCurrency(pnl, { decimals: 0 })

            const totalValue =
              sortBy === "trade_count" ? (data[0]?.trade_count ?? 0) : (data[0]?.pnl ?? 0)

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
                      {token_denom}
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
                    {displayValue} {sortBy === "trade_count" ? "Trades" : ""}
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
