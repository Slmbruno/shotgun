import React, { useMemo } from "react"

import { useTierStatsQuery, useTraderTimeSeries } from "../../hooks"
import { useCurrencyFormatter, useIsDesktop } from "~/hooks"

import LineChart from "~/components/LineChart"
import Loader from "~/components/Loader"
import { Cell } from "~/components/tableCells"
import { Skeleton } from "~/components/ui"

import { ProtocolKeys } from "~/constants/protocols"
import { Tier } from "~/types"
import { cn, getTimeDifference } from "~/utils"
import { formatPercentage } from "~/utils/format"
import { mapTimeSeriesData } from "~/utils/timeSeries"
import PortfolioStats from "./PortfolioStats"
import RankStats from "./RankStats"
import StatsCarousel from "./StatsCarousel"

interface WrapperProps {
  children: React.ReactNode
  className?: string
}

const Wrapper = ({ children, className = "" }: WrapperProps) => (
  <div
    className={cn(
      "flex-1 rounded-xl bg-gradient-to-r from-white/[0.04] to-white/10 p-3",
      className
    )}
  >
    {children}
  </div>
)

interface Props {
  traderAddress: string
  protocol: ProtocolKeys | null
}

const TraderStats = ({ traderAddress, protocol }: Props) => {
  const tierStatsQuery = useTierStatsQuery(traderAddress, protocol, Tier.ALL_TIME)
  const timeSeriesQuery = useTraderTimeSeries(traderAddress, protocol, Tier.ALL_TIME, 7)

  const isDesktop = useIsDesktop()
  const { formatCurrency } = useCurrencyFormatter()

  const timeSeriesData = useMemo(() => {
    if (!timeSeriesQuery.data || timeSeriesQuery.isLoading) return []

    return mapTimeSeriesData(Object.entries(timeSeriesQuery.data.timeseries || {}))
  }, [timeSeriesQuery.data, timeSeriesQuery.isLoading])

  return (
    <div className="grid w-full grid-cols-2 gap-3 p-3 lg:mb-8 lg:grid-cols-10 lg:gap-4 lg:p-0">
      <Wrapper className="flex justify-between gap-1 lg:col-span-2">
        <div className="space-y-1">
          {tierStatsQuery.isLoading ? (
            <Skeleton className="flex h-8 w-32" />
          ) : (
            <Cell className="text-base font-bold lg:text-2xl" value={tierStatsQuery.data?.pnl} />
          )}

          <p className="text-text-secondary">PnL</p>
        </div>

        <div className="grid h-12 w-1/4 place-content-center lg:h-14">
          {timeSeriesQuery.isLoading ? (
            <Loader size={24} />
          ) : (
            <LineChart data={timeSeriesData} axes={false} zoom={false} />
          )}
        </div>
      </Wrapper>

      <Wrapper className="space-y-1 lg:order-5 lg:col-span-2">
        <div>
          {tierStatsQuery.isLoading ? (
            <Skeleton className="flex h-8 w-32" />
          ) : (
            <Cell
              percentage
              className="text-base font-bold lg:text-2xl"
              value={tierStatsQuery.data?.roi}
            />
          )}
        </div>
        <p className="text-text-secondary">ROI</p>
      </Wrapper>

      <Wrapper className="space-y-1 lg:order-2 lg:col-span-2">
        <div>
          {tierStatsQuery.isLoading ? (
            <Skeleton className="flex h-8 w-32" />
          ) : (
            <Cell
              percentage
              className="text-base font-bold lg:text-2xl"
              value={
                tierStatsQuery.data?.wins && tierStatsQuery.data?.trade_count
                  ? (tierStatsQuery.data?.wins / tierStatsQuery.data?.trade_count) * 100
                  : null
              }
            />
          )}
        </div>
        <p className="text-text-secondary">Win Rate</p>
      </Wrapper>

      <Wrapper className="space-y-1 lg:order-6 lg:col-span-2">
        <div>
          {tierStatsQuery.isLoading ? (
            <Skeleton className="flex h-8 w-32" />
          ) : (
            <p className="text-base font-bold lg:text-2xl">
              {tierStatsQuery.data?.trade_count ? (
                tierStatsQuery.data.trade_count
              ) : (
                <span className="text-text-muted">--/--</span>
              )}
            </p>
          )}
        </div>
        <p className="text-text-secondary">Total Orders</p>
      </Wrapper>

      <Wrapper className="relative col-span-2 row-span-3 flex flex-col lg:order-3 lg:col-span-3">
        {isDesktop ? (
          <RankStats protocol={protocol} traderAddress={traderAddress} />
        ) : (
          <div>
            <StatsCarousel protocol={protocol} traderAddress={traderAddress} />
          </div>
        )}
      </Wrapper>

      {isDesktop && (
        <Wrapper className="col-span-2 row-span-3 flex flex-col lg:order-4 lg:col-span-3">
          <PortfolioStats traderAddress={traderAddress} />
        </Wrapper>
      )}

      <Wrapper className="col-span-2 grid grid-cols-2 gap-x-6 gap-y-2 lg:order-7 lg:col-span-4">
        <div className="flex items-center justify-between gap-4 whitespace-nowrap">
          <p className="whitespace-nowrap text-text-secondary">Last Trade</p>

          {tierStatsQuery.isLoading ? (
            <Skeleton className="flex h-5 w-full" />
          ) : tierStatsQuery.data?.first_open_trade ? (
            <p>{getTimeDifference(tierStatsQuery.data?.last_closed_trade)}</p>
          ) : (
            <span className="text-text-muted">--/--</span>
          )}
        </div>
        <div className="flex items-center justify-between gap-4 whitespace-nowrap">
          <p className="text-text-secondary">Avg. Leverage</p>
          {tierStatsQuery.isLoading ? (
            <Skeleton className="flex h-5 w-full" />
          ) : (
            <p>{tierStatsQuery.data?.avg_leverage}x</p>
          )}
        </div>
        <div className="flex items-center justify-between gap-4 whitespace-nowrap">
          <p className="text-text-secondary">Avg. Volume</p>

          {tierStatsQuery.isLoading ? (
            <Skeleton className="flex h-5 w-full" />
          ) : (
            <p>
              {formatCurrency(tierStatsQuery.data?.avg_volume || null, { abbreviate: !isDesktop })}
            </p>
          )}
        </div>
        <div className="flex items-center justify-between gap-4 whitespace-nowrap">
          <p className="text-text-secondary">Runtime</p>
          {tierStatsQuery.isLoading ? (
            <Skeleton className="flex h-5 w-full" />
          ) : (
            <p>
              {tierStatsQuery.data?.first_open_trade ? (
                getTimeDifference(tierStatsQuery.data?.first_open_trade)
              ) : (
                <span className="text-text-muted">--/--</span>
              )}
            </p>
          )}
        </div>
        <div className="flex items-center justify-between gap-4 whitespace-nowrap">
          <p className="text-text-secondary">Profit Rate</p>
          {tierStatsQuery.isLoading ? (
            <Skeleton className="h-4 w-14" />
          ) : (
            <p>{formatPercentage(tierStatsQuery.data?.profit_rate)}</p>
          )}
        </div>
        <div className="flex items-center justify-between gap-4 whitespace-nowrap">
          <p className="text-text-secondary">Followers</p>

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

export default TraderStats
