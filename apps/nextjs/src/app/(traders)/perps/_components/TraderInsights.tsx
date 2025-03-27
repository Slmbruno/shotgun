import React, { useMemo } from "react"
import { UseQueryResult } from "@tanstack/react-query"

import TradersComparison from "~/app/(_qa-testing)/markets/_components/MarketsSheet/TradersComparison"
import { Skeleton } from "~/components/ui"

import { TraderInsights as TraderInsightsI } from "@shotgun/types"
import { formatAmount, formatPercentage } from "@shotgun/utils/format"

type Props = {
  query: UseQueryResult<TraderInsightsI, Error>
}

const TraderInsights = ({ query }: Props) => {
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
      {!isLoading && !hasData && (
        <div className="absolute inset-0 grid size-full place-content-center bg-[#131727]/90 text-xs text-muted-foreground backdrop-blur-sm">
          No data found, please try other filters.
        </div>
      )}

      <div className="flex items-center justify-between border-t border-border-background p-4">
        <div className="flex w-full flex-col gap-2">
          <div className="flex justify-between">
            <div className="flex items-center gap-2 whitespace-nowrap font-bold text-[#60CA8B]">
              BULLS{" "}
              {isLoading ? (
                <Skeleton className="h-4 w-12" />
              ) : (
                <span className="text-text">
                  {formatPercentage(bullSentiment, { decimals: 0 })}
                </span>
              )}
            </div>

            <div className="flex items-center gap-2 whitespace-nowrap font-bold text-[#E34F52]">
              {isLoading ? (
                <Skeleton className="h-4 w-12" />
              ) : (
                <span className="text-text">
                  {formatPercentage(shortSentiment, { decimals: 0 })}
                </span>
              )}{" "}
              BEARS
            </div>
          </div>

          <div className="flex h-2 w-full gap-1 rounded-sm bg-[#E34F52]">
            <div
              className="h-full rounded-sm bg-[#60CA8B]"
              style={{ width: `${bullSentiment}%` }}
            />
          </div>

          <div className="flex justify-between">
            <div className="flex items-center gap-1 text-[#777E8C]">
              {isLoading ? (
                <Skeleton className="h-4 w-12" />
              ) : (
                formatAmount(bullOrders, { decimals: 0 })
              )}{" "}
              Open Orders
            </div>
            <div className="flex items-center gap-1 text-[#777E8C]">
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
