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

  //TODO
  const Wrapper = ({ title, children }: { title: string; children: React.ReactNode }) => (
    <div className="flex items-center justify-between gap-4 text-xs whitespace-nowrap">
      <p className="text-foreground-tertiary text-xs whitespace-nowrap">{title}</p>
      <p className="font-semibold">
        {tierStatsQuery.isLoading ? <Skeleton className="flex h-4 w-full" /> : children}
      </p>
    </div>
  )

  return (
    <Card className="size-full">
      <CardContent className="relative size-full">
        <div
          className={cn("absolute -top-px left-6 z-20 h-0.5 w-1/3", {
            "bg-[linear-gradient(90deg,rgba(43,129,79,0)_0%,rgba(43,129,79,0.5)_50.5%,rgba(43,129,79,0)_100%)]":
              Number(tierStatsQuery.data?.roi) > 0,
            "bg-[linear-gradient(90deg,rgba(255,0,0,0)_0%,rgba(255,0,0,0.5)_50.5%,rgba(255,0,0,0)_100%)]":
              Number(tierStatsQuery.data?.roi) < 0,
          })}
        />
        <div
          className={cn("absolute -top-1/3 -left-1/4 h-2/3 w-3/4 blur-[90px]", {
            "bg-positive/20": Number(tierStatsQuery.data?.roi) > 0,
            "bg-destructive/20": Number(tierStatsQuery.data?.roi) < 0,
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
                value={tierStatsQuery.data?.pnl}
                className="text-3xl font-semibold! drop-shadow-[0px_0px_6px_#BCFF9E33]"
              />
            )}
            <Badge
              size="sm"
              className="w-fit text-base font-semibold"
              variant={Number(tierStatsQuery.data?.roi) < 0 ? "destructive" : "positive"}
            >
              ROI: <Cell value={tierStatsQuery.data?.roi} percentage />
            </Badge>
          </div>

          {protocol !== PerpsProtocolKeys.HYPERLIQUID ? (
            <PnLTimeSeries data={timeSeriesData} isLoading={hyperliquidTimeSeriesQuery.isLoading} />
          ) : null}
        </div>

        <Separator className="my-4" />

        <div className="flex">
          <div className="flex flex-1 flex-col gap-2.5">
            <div className="flex-1">
              <div className="font-semibold">
                {formatCurrency(tierStatsQuery.data?.avg_volume ?? 0, { abbreviate: true })}
              </div>
              <p className="text-foreground-tertiary text-xs">Avg. Vol</p>
            </div>

            <div className="flex-1">
              <div className="font-semibold">
                {tierStatsQuery.isLoading ? (
                  <Skeleton className="flex h-5 w-32" />
                ) : (
                  <p>
                    {tierStatsQuery.data?.trade_count ?? (
                      <span className="text-foreground-tertiary">--/--</span>
                    )}
                  </p>
                )}
              </div>
              <p className="text-foreground-tertiary text-xs">Trades</p>
            </div>

            <div className="flex-1">
              {tierStatsQuery.isLoading ? (
                <Skeleton className="flex h-5 w-32" />
              ) : (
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
              )}
              <p className="text-foreground-tertiary text-xs">Win Rate</p>
            </div>
          </div>

          <div className="flex flex-1 flex-col gap-2">
            <Wrapper title="Last Trade">
              {getTimeDifference(tierStatsQuery.data?.last_closed_trade ?? 0)}
            </Wrapper>
            {protocol !== PerpsProtocolKeys.HYPERLIQUID && (
              <Wrapper title="Avg. Leverage">{tierStatsQuery.data?.avg_leverage}x</Wrapper>
            )}
            <Wrapper title="Runtime">
              {getTimeDifference(tierStatsQuery.data?.first_open_trade ?? 0)}
            </Wrapper>

            {protocol !== PerpsProtocolKeys.HYPERLIQUID && (
              <>
                <Wrapper title="L / S Ratio">
                  {formatPercentage(lsRatio.value, { decimals: 0 })}{" "}
                  {lsRatio.isLong ? "LONG" : "SHORT"}
                </Wrapper>
                <Wrapper title="Followers">{followersQuery.data?.count}</Wrapper>
              </>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

export default PerpTraderStats
