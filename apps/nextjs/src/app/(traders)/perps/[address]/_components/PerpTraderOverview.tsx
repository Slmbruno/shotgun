"use client"

import React, { useMemo } from "react"
import { useParams } from "next/navigation"

import usePerpTraderParams from "../_hooks/usePerpTraderParams"
import { useTraderTimeSeries } from "../../_hooks"
import { useTierStatsQuery } from "@shotgun/hooks/perps"
import { useCurrencyFormatter, useIsDesktop } from "~/hooks"
import { apiBaseUrl } from "~/hooks/useCurrenciesApi"

import LineChart from "~/components/LineChart"
import Loader from "~/components/Loader"
import { Cell } from "~/components/tableCells"
import { Skeleton } from "~/components/ui"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "~/components/ui/Select"

import { Tier, tierLabelMap } from "@shotgun/types"
import { ChainKeys } from "@shotgun/types/chains"
import { cn, getTimeDifference } from "@shotgun/utils"
import { formatPercentage } from "@shotgun/utils/format"
import { mapTimeSeriesData } from "@shotgun/utils/timeSeries"

import PortfolioStats from "./PortfolioStats"
import RankStats from "./RankStats"
import StatsCarousel from "./StatsCarousel"

interface WrapperProps {
  children: React.ReactNode
  className?: string
}

const Wrapper = ({ children, className = "" }: WrapperProps) => (
  <div className={cn("flex-1 rounded-xl bg-white/[0.02] px-4 py-3", className)}>{children}</div>
)

const PerpTraderOverview = () => {
  const [{ protocol, tier }, setParams] = usePerpTraderParams()

  const { address } = useParams<{ address: string }>()

  const isDesktop = useIsDesktop()
  const { formatCurrency } = useCurrencyFormatter()

  const timeSeriesQuery = useTraderTimeSeries(address, protocol, tier, 7)
  const tierStatsQuery = useTierStatsQuery(apiBaseUrl, { address, protocol, tier })

  const timeSeriesData = useMemo(() => {
    if (timeSeriesQuery.isLoading || !timeSeriesQuery.data) return []

    return mapTimeSeriesData(Object.entries(timeSeriesQuery.data.timeseries))
  }, [timeSeriesQuery.data, timeSeriesQuery.isLoading])

  return (
    <div className="grid w-full grid-cols-2 gap-2 p-3 lg:mb-8 lg:grid-cols-12 lg:p-0">
      <Wrapper className="flex items-center justify-between gap-1 lg:col-span-2">
        <div className="flex flex-col gap-1">
          {tierStatsQuery.isLoading ? (
            <Skeleton className="flex h-5 w-32" />
          ) : (
            <Cell className="!font-bold" value={tierStatsQuery.data?.pnl} />
          )}

          <p className="text-[#ABAEB9]">Realized PnL</p>
        </div>

        <div className="grid h-10 w-1/4 place-content-center">
          {timeSeriesQuery.isLoading ? (
            <Loader contained />
          ) : (
            <LineChart data={timeSeriesData} axes={false} zoom={false} />
          )}
        </div>
      </Wrapper>

      <Wrapper className="space-y-1 lg:order-5 lg:col-span-2">
        <div>
          {tierStatsQuery.isLoading ? (
            <Skeleton className="flex h-5 w-32" />
          ) : (
            <Cell percentage className="font-bold" value={tierStatsQuery.data?.roi} />
          )}
        </div>
        <p className="text-[#ABAEB9]">Realized ROI</p>
      </Wrapper>

      <Wrapper className="space-y-1 lg:order-2 lg:col-span-2">
        <div className="flex justify-between">
          <div>
            {tierStatsQuery.isLoading ? (
              <Skeleton className="flex h-5 w-32" />
            ) : (
              <Cell
                percentage
                className="font-bold"
                value={
                  tierStatsQuery.data?.wins && tierStatsQuery.data.trade_count
                    ? (tierStatsQuery.data.wins / tierStatsQuery.data.trade_count) * 100
                    : null
                }
              />
            )}
          </div>

          <Select defaultValue={tier} onValueChange={(val) => setParams({ tier: val as Tier })}>
            <SelectTrigger size="sm" className="lg:w-24">
              <SelectValue placeholder="Sort By" />
            </SelectTrigger>
            <SelectContent>
              {Object.values(Tier).map((entry) => (
                <SelectItem key={entry} value={entry}>
                  {tierLabelMap[entry]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <p className="text-[#ABAEB9]">Win Rate</p>
      </Wrapper>

      <Wrapper className="space-y-1 lg:order-6 lg:col-span-2">
        <div>
          {tierStatsQuery.isLoading ? (
            <Skeleton className="flex h-5 w-32" />
          ) : (
            <p className="font-bold">
              {tierStatsQuery.data?.trade_count ? (
                tierStatsQuery.data.trade_count
              ) : (
                <span className="text-text-muted">--/--</span>
              )}
            </p>
          )}
        </div>
        <p className="text-[#ABAEB9]">Total Orders</p>
      </Wrapper>

      <Wrapper className="relative col-span-2 row-span-3 flex flex-col lg:order-3 lg:col-span-4">
        {isDesktop ? (
          <RankStats protocol={protocol} traderAddress={address} />
        ) : (
          <div>
            <StatsCarousel protocol={protocol} traderAddress={address} />
          </div>
        )}
      </Wrapper>

      {isDesktop && (
        <Wrapper className="col-span-2 row-span-3 flex flex-col lg:order-4 lg:col-span-4">
          <PortfolioStats traderAddress={address} chain={ChainKeys.ARBITRUM} />
        </Wrapper>
      )}

      <Wrapper className="col-span-2 grid grid-cols-2 gap-x-6 gap-y-2 lg:order-7 lg:col-span-4">
        <div className="flex items-center justify-between gap-4 whitespace-nowrap">
          <p className="whitespace-nowrap text-[#ABAEB9]">Last Trade</p>

          {tierStatsQuery.isLoading ? (
            <Skeleton className="flex h-5 w-full" />
          ) : tierStatsQuery.data?.first_open_trade ? (
            <p>{getTimeDifference(tierStatsQuery.data.last_closed_trade)}</p>
          ) : (
            <span className="text-text-muted">--/--</span>
          )}
        </div>
        <div className="flex items-center justify-between gap-4 whitespace-nowrap">
          <p className="text-[#ABAEB9]">Avg. Leverage</p>
          {tierStatsQuery.isLoading ? (
            <Skeleton className="flex h-5 w-full" />
          ) : (
            <p>{tierStatsQuery.data?.avg_leverage}x</p>
          )}
        </div>
        <div className="flex items-center justify-between gap-4 whitespace-nowrap">
          <p className="text-[#ABAEB9]">Avg. Volume</p>

          {tierStatsQuery.isLoading ? (
            <Skeleton className="flex h-5 w-full" />
          ) : (
            <p>
              {formatCurrency(tierStatsQuery.data?.avg_volume ?? null, { abbreviate: !isDesktop })}
            </p>
          )}
        </div>
        <div className="flex items-center justify-between gap-4 whitespace-nowrap">
          <p className="text-[#ABAEB9]">Runtime</p>
          {tierStatsQuery.isLoading ? (
            <Skeleton className="flex h-5 w-full" />
          ) : (
            <p>
              {tierStatsQuery.data?.first_open_trade ? (
                getTimeDifference(tierStatsQuery.data.first_open_trade)
              ) : (
                <span className="text-text-muted">--/--</span>
              )}
            </p>
          )}
        </div>
        <div className="flex items-center justify-between gap-4 whitespace-nowrap">
          <p className="text-[#ABAEB9]">Profit Rate</p>
          {tierStatsQuery.isLoading ? (
            <Skeleton className="h-4 w-14" />
          ) : (
            <p>{formatPercentage(tierStatsQuery.data?.profit_rate)}</p>
          )}
        </div>
        <div className="flex items-center justify-between gap-4 whitespace-nowrap">
          <p className="text-[#ABAEB9]">Followers</p>

          {tierStatsQuery.isLoading ? (
            <Skeleton className="h-4 w-14" />
          ) : (
            <p>{tierStatsQuery.data?.number_followers}</p>
          )}
        </div>
      </Wrapper>
    </div>
  )
}

export default PerpTraderOverview
