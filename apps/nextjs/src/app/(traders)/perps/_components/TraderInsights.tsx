import React, { useMemo } from "react"
import { UseQueryResult } from "@tanstack/react-query"

import usePerpsQueryState from "../_hooks/usePerpsQueryState"

import TradersComparison from "~/app/(_qa-testing)/markets/_components/MarketsSheet/TradersComparison"
import NoDataOverlay from "~/components/NoDataOverlay"
import { Skeleton } from "~/components/ui"

import { TraderInsights as TraderInsightsI } from "@shotgun/types"
import { ProtocolKeys } from "@shotgun/types/protocols"
import { formatAmount, formatPercentage } from "@shotgun/utils/format"

type Props = {
  query: UseQueryResult<TraderInsightsI, Error>
}

const TraderInsights = ({ query }: Props) => {
  const [{ protocols }] = usePerpsQueryState()
  const { data, isLoading } = query

  const {
    hasData,
    bullOrders,
    bearOrders,
    bullSentiment,
    shortSentiment,
    longVolume,
    shortVolume,
  } = useMemo(() => {
    let bullOrders = 0
    let bearOrders = 0
    let shortVolume = 0
    let longVolume = 0

    data?.global_stats.forEach((entry) => {
      shortVolume += entry.short_total_volume
      longVolume += entry.long_total_volume
      bullOrders += entry.long_total_count
      bearOrders += entry.short_total_count
    })

    const totalOrders = bullOrders + bearOrders

    return {
      hasData: data && data.global_stats.length > 0,
      bullSentiment: (bullOrders / totalOrders) * 100,
      shortSentiment: (bearOrders / totalOrders) * 100,
      shortVolume,
      longVolume,
      bullOrders,
      bearOrders,
    }
  }, [data])

  return (
    <div className="relative flex h-full flex-col">
      {(protocols.includes(ProtocolKeys.HYPERLIQUID) || (!isLoading && !hasData)) && (
        <NoDataOverlay
          message={
            protocols.includes(ProtocolKeys.HYPERLIQUID)
              ? "Data not available for Hyperliquid"
              : "No data found, please try other filters."
          }
        />
      )}

      <div className="border-border flex items-center justify-between border-b p-4">
        <div className="flex w-full flex-col gap-2">
          <div className="flex justify-between">
            <div className="text-positive-foreground flex items-center gap-2 font-medium whitespace-nowrap">
              BULLS{" "}
              {isLoading ? (
                <Skeleton className="h-4 w-12" />
              ) : (
                <span className="text-foreground font-bold">
                  {formatPercentage(bullSentiment, { decimals: 0 })}
                </span>
              )}
            </div>

            <div className="text-destructive-foreground flex items-center gap-2 font-medium whitespace-nowrap">
              {isLoading ? (
                <Skeleton className="h-4 w-12" />
              ) : (
                <span className="text-foreground font-bold">
                  {formatPercentage(shortSentiment, { decimals: 0 })}
                </span>
              )}{" "}
              BEARS
            </div>
          </div>

          <div className="bg-destructive-foreground flex h-2 w-full rounded-full">
            <div
              className="bg-positive-foreground h-full rounded-l-full"
              style={{ width: `calc(${bullSentiment}% - 1px)` }}
            />
            <div className="bg-background w-0.5" />
            <div
              className="bg-destructive-foreground h-full rounded-r-full"
              style={{ width: `calc(${shortSentiment}% - 1px)` }}
            />
          </div>

          <div className="flex justify-between">
            <div className="text-muted-foreground flex items-center gap-1">
              {isLoading ? (
                <Skeleton className="h-4 w-12" />
              ) : (
                formatAmount(bullOrders, { decimals: 0 })
              )}{" "}
              Open Orders
            </div>
            <div className="text-muted-foreground flex items-center gap-1">
              {isLoading ? (
                <Skeleton className="h-4 w-12" />
              ) : (
                formatAmount(bearOrders, { decimals: 0 })
              )}{" "}
              Open Orders
            </div>
          </div>
        </div>
      </div>

      <div className="custom-scrollbar min-h-0 flex-1 overflow-auto">
        <TradersComparison
          data={data?.avg_stats}
          header={false}
          longVolume={longVolume}
          shortVolume={shortVolume}
        />
      </div>
    </div>
  )
}

export default TraderInsights
