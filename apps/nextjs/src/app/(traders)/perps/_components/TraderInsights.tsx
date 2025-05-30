import React, { useMemo } from "react"
import { UseQueryResult } from "@tanstack/react-query"

import usePerpsQueryState from "../_hooks/usePerpsQueryState"

import TradersComparison from "~/app/(_qa-testing)/markets/_components/MarketsSheet/TradersComparison"
import NoDataOverlay from "~/components/NoDataOverlay"
import { Skeleton } from "~/components/ui"

import { TraderInsights as TraderInsightsI } from "@shotgun/types"
import { ProtocolKeys } from "@shotgun/types/protocols"
import { cn } from "@shotgun/utils"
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

  const isLongSentiment = bullSentiment > shortSentiment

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

      <div
        className={cn("border-border relative flex items-center justify-between border-b p-4", {
          "from-primary/[0.02] to-background/0 bg-gradient-to-r": isLongSentiment,
          "from-destructive/[0.02] to-background/0 bg-gradient-to-l": !isLongSentiment,
        })}
      >
        {isLongSentiment ? (
          <div className="from-primary/0 via-primary/50 to-primary/0 absolute left-0 h-full w-0.5 bg-gradient-to-b" />
        ) : (
          <div className="from-destructive/0 via-destructive/50 to-desfrom-destructive/0 absolute right-0 h-full w-0.5 bg-gradient-to-b" />
        )}

        <div className="flex w-full flex-col gap-2">
          <div className="flex justify-between">
            <div
              className={cn(
                "text-primary flex items-center gap-2 font-medium whitespace-nowrap",
                isLongSentiment ? "text-primary" : "text-muted-foreground"
              )}
            >
              LONG{" "}
              {isLoading ? (
                <Skeleton className="h-4 w-12" />
              ) : (
                <span
                  className={cn(
                    "font-bold",
                    isLongSentiment ? "text-foreground" : "text-muted-foreground"
                  )}
                >
                  {formatPercentage(bullSentiment, { decimals: 0 })}
                </span>
              )}
            </div>

            <div
              className={cn(
                "flex items-center gap-2 font-medium whitespace-nowrap",
                shortSentiment > bullSentiment
                  ? "text-destructive-foreground"
                  : "text-muted-foreground"
              )}
            >
              {isLoading ? (
                <Skeleton className="h-4 w-12" />
              ) : (
                <span
                  className={cn(
                    "font-bold",
                    isLongSentiment ? "text-muted-foreground" : "text-foreground"
                  )}
                >
                  {formatPercentage(shortSentiment, { decimals: 0 })}
                </span>
              )}{" "}
              SHORT
            </div>
          </div>

          <div className="bg-input flex h-1 w-full rounded-full">
            <div
              className="bg-primary h-full rounded-l-full"
              style={{ width: `${bullSentiment}%` }}
            />
            <div
              className="bg-destructive-foreground ml-auto h-full rounded-r-full"
              style={{ width: `${shortSentiment}%` }}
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
