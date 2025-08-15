import React, { useMemo } from "react"
import { useParams } from "next/navigation"

import usePerpTraderParams from "../_hooks/usePerpTraderParams"
import { useTraderTimeSeries } from "../../../_hooks"
import { useCurrencyFormatter } from "@shotgun/hooks"
import { useFollowersCountQuery } from "@shotgun/hooks/favorites"
import { usePerpsAvailableTiersQuery, useTraderTierStatsQuery } from "@shotgun/hooks/perps"
import {
  useHyperliquidQuery,
  useHyperliquidTimeSeriesQuery,
} from "@shotgun/hooks/perps/hyperliquid"

import { StatsRow } from "~/app/portfolio/_components/Spot/SpotPortfolioStats"
import { Card, CardContent } from "~/components/Card"
import { Cell } from "~/components/tableCells"
import { Separator, Skeleton } from "~/components/ui"
import { Badge } from "~/components/ui/Badge"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "~/components/ui/Select"

import { Tier, tierLabelMap, TraderType } from "@shotgun/types"
import { PerpsProtocolKeys } from "@shotgun/types/protocols"
import { cn, getTimeDifference } from "@shotgun/utils"
import { formatPercentage } from "@shotgun/utils/format"
import { mapTimeSeriesData } from "@shotgun/utils/timeSeries"

import { apiBaseUrl, perpsApiBaseUrl } from "~/constants"
import PnLTimeSeries from "./PnLTimeSeries"

const PerpTraderStats = () => {
  const [{ tier, hyperliquidTier }, setParams] = usePerpTraderParams()

  const { protocol } = useParams<{ protocol: PerpsProtocolKeys }>()

  const { address } = useParams<{ address: string }>()

  const { formatCurrency } = useCurrencyFormatter()

  const isHyperLiquid = protocol === PerpsProtocolKeys.HYPERLIQUID
  const perpsAvailableTiersQuery = usePerpsAvailableTiersQuery(
    perpsApiBaseUrl,
    {
      address,
      protocol,
    },
    { enabled: !isHyperLiquid }
  )
  const perpsStatsQuery = useTraderTierStatsQuery(
    perpsApiBaseUrl,
    { address, protocol, tier },
    { enabled: !isHyperLiquid }
  )
  const timeSeriesQuery = useTraderTimeSeries(address, protocol, tier, 7, {
    enabled: !isHyperLiquid,
  })

  const hyperliquidTimeSeriesQuery = useHyperliquidTimeSeriesQuery(address)
  const { data: hyperliquidData, isLoading: hyperStatsLoading } = useHyperliquidQuery(
    perpsApiBaseUrl,
    address,
    protocol
  )

  const tierStatsQuery = useMemo(() => {
    if (protocol === PerpsProtocolKeys.HYPERLIQUID) {
      return { isLoading: hyperStatsLoading, data: hyperliquidData?.traderStats }
    }

    return { isLoading: perpsStatsQuery.isLoading, data: perpsStatsQuery.data }
  }, [hyperliquidData, hyperStatsLoading, perpsStatsQuery, protocol])

  const followersQuery = useFollowersCountQuery(apiBaseUrl, {
    type: TraderType.PERPS,
    wallet: address,
  })

  const availableTiers = useMemo(() => {
    if (protocol === PerpsProtocolKeys.HYPERLIQUID) {
      return Object.keys(hyperliquidTimeSeriesQuery.data ?? {})
    }

    return perpsAvailableTiersQuery.data ?? []
  }, [hyperliquidTimeSeriesQuery.data, perpsAvailableTiersQuery.data, protocol])

  const timeSeriesData = useMemo(() => {
    if (protocol === PerpsProtocolKeys.HYPERLIQUID) {
      if (hyperliquidTimeSeriesQuery.isLoading || !hyperliquidTimeSeriesQuery.data) return []

      // eslint-disable-next-line @typescript-eslint/no-unnecessary-condition
      if (!hyperliquidTimeSeriesQuery.data[hyperliquidTier]) {
        return []
      }

      return mapTimeSeriesData(Object.entries(hyperliquidTimeSeriesQuery.data[hyperliquidTier]))
    }

    if (timeSeriesQuery.isLoading || !timeSeriesQuery.data) return []

    return mapTimeSeriesData(Object.entries(timeSeriesQuery.data.timeseries))
  }, [
    hyperliquidTier,
    hyperliquidTimeSeriesQuery.data,
    hyperliquidTimeSeriesQuery.isLoading,
    protocol,
    timeSeriesQuery.data,
    timeSeriesQuery.isLoading,
  ])

  const lsRatio = useMemo(() => {
    const longs = tierStatsQuery.data?.long_positions
    const shorts = tierStatsQuery.data?.short_positions

    const longPercentage = longs ? (longs / (tierStatsQuery.data?.trade_count ?? 0)) * 100 : 0
    const shortPercentage = shorts ? (shorts / (tierStatsQuery.data?.trade_count ?? 0)) * 100 : 0

    const isLong = longPercentage > shortPercentage

    return { value: isLong ? longPercentage : shortPercentage, isLong }
  }, [tierStatsQuery.data])

  return (
    <Card className="size-full">
      <CardContent className="relative size-full">
        {/* <div
          className={cn("absolute -top-px left-6 z-20 h-0.5 w-1/3", {
            "bg-[linear-gradient(90deg,rgba(43,129,79,0)_0%,rgba(43,129,79,0.5)_50.5%,rgba(43,129,79,0)_100%)]":
              Number(tierStatsQuery.data?.roi) > 0,
            "bg-[linear-gradient(90deg,rgba(255,0,0,0)_0%,rgba(255,0,0,0.5)_50.5%,rgba(255,0,0,0)_100%)]":
              Number(tierStatsQuery.data?.roi) < 0,
          })}
        /> */}
        <div
          className={cn("absolute -top-1/3 -left-1/4 h-2/3 w-3/4 blur-[90px]", {
            "bg-positive/15": Number(tierStatsQuery.data?.roi) > 0,
            "bg-destructive/15": Number(tierStatsQuery.data?.roi) < 0,
          })}
        />

        <div className="mb-3 flex justify-between">
          <p className="text-base font-medium">PnL</p>

          {protocol === PerpsProtocolKeys.HYPERLIQUID ? null : (
            //   <Select
            //     defaultValue={hyperliquidTier}
            //     disabled={true}
            //     onValueChange={(val) => setParams({ hyperliquidTier: val as HyperLiquidTier })}
            //   >
            //     <SelectTrigger>
            //       <SelectValue placeholder="Tier" />
            //     </SelectTrigger>
            //     <SelectContent align="end">
            //       {Object.values(HyperLiquidTier).map((entry) => (
            //         <SelectItem key={entry} value={entry} disabled={!availableTiers.includes(entry)}>
            //           {hyperLiquidTierLabelMap[entry]}
            //         </SelectItem>
            //       ))}
            //     </SelectContent>
            //   </Select>
            // ) : (
            <Select
              defaultValue={tier}
              disabled={perpsStatsQuery.isLoading}
              onValueChange={(val) => setParams({ tier: val as Tier })}
            >
              <SelectTrigger>
                <SelectValue placeholder="Tier" />
              </SelectTrigger>
              <SelectContent align="end">
                {Object.values(Tier).map((entry) => (
                  <SelectItem key={entry} value={entry} disabled={!availableTiers.includes(entry)}>
                    {tierLabelMap[entry]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
        </div>

        <div className="flex justify-between gap-4">
          <div className="flex w-full flex-col gap-2">
            {tierStatsQuery.isLoading ? (
              <Skeleton className="flex h-8 w-32" />
            ) : (
              <Cell
                signed
                value={tierStatsQuery.data?.pnl}
                className="text-3xl font-semibold! drop-shadow-[0px_0px_6px_#BCFF9E33]"
              />
            )}
            <Badge
              size="sm"
              className="w-fit text-base font-semibold"
              variant={Number(tierStatsQuery.data?.roi) < 0 ? "destructive" : "positive"}
            >
              ROI: <Cell signed value={tierStatsQuery.data?.roi} percentage />
            </Badge>
          </div>

          {protocol !== PerpsProtocolKeys.HYPERLIQUID ? (
            <PnLTimeSeries data={timeSeriesData} isLoading={hyperliquidTimeSeriesQuery.isLoading} />
          ) : null}
        </div>

        <Separator className="my-4" />

        <div className="flex gap-3">
          <div className="flex flex-1 flex-col gap-2.5">
            <StatsRow
              label="Avg. Vol"
              value={
                <p>{formatCurrency(tierStatsQuery.data?.avg_volume ?? 0, { abbreviate: true })}</p>
              }
              isLoading={tierStatsQuery.isLoading}
            />

            <StatsRow
              label="Trades"
              value={
                <div className="flex items-end">
                  <p className="pr-2">
                    {Number(
                      (tierStatsQuery.data?.losses ?? 0) + (tierStatsQuery.data?.wins ?? 0)
                    )}{" "}
                  </p>
                  <p className="text-xxs text-border-secondary">
                    <span className="text-primary-green">{tierStatsQuery.data?.wins}</span>
                    {" / "}
                    <span className="text-primary-red"> {tierStatsQuery.data?.losses}</span>
                  </p>
                </div>
              }
              isLoading={tierStatsQuery.isLoading}
            />

            <StatsRow
              label="Win Rate"
              isLoading={tierStatsQuery.isLoading}
              value={
                <Cell
                  percentage
                  colorCoded={false}
                  className="font-semibold"
                  value={
                    tierStatsQuery.data?.wins && tierStatsQuery.data.trade_count
                      ? (tierStatsQuery.data.wins / tierStatsQuery.data.trade_count) * 100
                      : null
                  }
                />
              }
            />
          </div>

          <Separator orientation="vertical" />

          <div className="grid flex-1 grid-cols-2 gap-2">
            <div className="flex flex-col gap-2.5">
              <StatsRow
                label="Last Trade"
                isLoading={tierStatsQuery.isLoading}
                value={<p>{getTimeDifference(tierStatsQuery.data?.last_closed_trade ?? 0)}</p>}
              />

              {protocol !== PerpsProtocolKeys.HYPERLIQUID && (
                <StatsRow
                  label="Avg. Leverage"
                  isLoading={tierStatsQuery.isLoading}
                  value={<p>{tierStatsQuery.data?.avg_leverage}x</p>}
                />
              )}

              <StatsRow
                label="Runtime"
                isLoading={tierStatsQuery.isLoading}
                value={<p>{getTimeDifference(tierStatsQuery.data?.first_open_trade ?? 0)}</p>}
              />
            </div>

            <div className="flex flex-col gap-2.5">
              {protocol !== PerpsProtocolKeys.HYPERLIQUID && (
                <>
                  <StatsRow
                    label="L/S Ratio"
                    isLoading={tierStatsQuery.isLoading}
                    value={
                      <p className="flex items-center gap-1">
                        <span className={cn(lsRatio.isLong ? "text-positive" : "text-destructive")}>
                          {lsRatio.isLong ? "LONG" : "SHORT"}
                        </span>
                        {formatPercentage(lsRatio.value, { decimals: 0 })}{" "}
                      </p>
                    }
                  />
                  <StatsRow
                    label="Followers"
                    isLoading={followersQuery.isLoading}
                    value={<p>{followersQuery.data?.count}</p>}
                  />
                </>
              )}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

export default PerpTraderStats
