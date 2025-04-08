import React, { useMemo } from "react"
import { UseQueryResult } from "@tanstack/react-query"

import TradersComparison from "~/app/(_qa-testing)/markets/_components/MarketsSheet/TradersComparison"
import NoDataOverlay from "~/components/NoDataOverlay"
import { Skeleton } from "~/components/ui"

import { TraderInsights as TraderInsightsI } from "@shotgun/types"
import { formatAmount, formatPercentage } from "@shotgun/utils/format"

type Props = {
  query: UseQueryResult<TraderInsightsI, Error>
}

const TraderInsights = ({ query }: Props) => {
  const { data, isLoading } = query

  console.log(data)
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
        <NoDataOverlay message="No data found, please try other filters." />
      )}

      <div className="flex items-center justify-between border-b border-white/[0.03] p-4">
        <div className="flex w-full flex-col gap-2">
          <div className="flex justify-between">
            <div className="flex items-center gap-2 whitespace-nowrap font-bold text-[#94EEB9]">
              BULLS{" "}
              {isLoading ? (
                <Skeleton className="h-4 w-12" />
              ) : (
                <span className="text-white">
                  {formatPercentage(bullSentiment, { decimals: 0 })}
                </span>
              )}
            </div>

            <div className="flex items-center gap-2 whitespace-nowrap font-bold text-[#F47180]">
              {isLoading ? (
                <Skeleton className="h-4 w-12" />
              ) : (
                <span className="text-white">
                  {formatPercentage(shortSentiment, { decimals: 0 })}
                </span>
              )}{" "}
              BEARS
            </div>
          </div>

          <div className="flex h-2 w-full gap-1 rounded-sm bg-[#F47180]">
            <div
              className="h-full rounded-sm bg-[#94EEB9]"
              style={{ width: `${bullSentiment}%` }}
            />
          </div>

          <div className="flex justify-between">
            <div className="flex items-center gap-1 text-muted-foreground">
              {isLoading ? (
                <Skeleton className="h-4 w-12" />
              ) : (
                formatAmount(bullOrders, { decimals: 0 })
              )}{" "}
              Open Orders
            </div>
            <div className="flex items-center gap-1 text-muted-foreground">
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
