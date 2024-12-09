import React, { useMemo } from "react"
import { ArrowUpRight } from "lucide-react"

import { useTierStatsQuery, useTraderTimeSeries } from "../../hooks"
import useAllocation from "../hooks/useAllocation"
import useBalances from "../hooks/useBalances"
import usePulsarApi from "../hooks/usePulsarApi"
import { useCurrencyFormatter, useIsDesktop } from "~/hooks"

import LineChart from "~/components/LineChart"
import Loader from "~/components/Loader"
import { Cell } from "~/components/tableCells"
import { Separator, Skeleton } from "~/components/ui"

import { ProtocolKeys } from "~/constants/protocols"
import { Tier } from "~/types"
import { cn, getTimeDifference } from "~/utils"
import { formatPercentage } from "~/utils/format"
import { mapTimeSeriesData } from "~/utils/timeSeries"
import PieChart from "./PieChart"
import RankStats from "./RankStats"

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

  const pulsarApiQuery = usePulsarApi(traderAddress)

  const totalAssets = useBalances(
    pulsarApiQuery?.data?.tokens.stats || [],
    pulsarApiQuery?.data?.integrations.stats || []
  )

  const allocation = useAllocation(
    pulsarApiQuery?.data?.tokens.stats || [],
    pulsarApiQuery?.data?.integrations.stats || []
  )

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

      <Wrapper className="col-span-2 row-span-3 flex flex-col lg:order-3 lg:col-span-3">
        <RankStats protocol={protocol} traderAddress={traderAddress} />
      </Wrapper>

      <Wrapper className="col-span-2 row-span-3 flex flex-col lg:order-4 lg:col-span-3">
        <div className="mb-2 flex items-center justify-between whitespace-nowrap font-bold">
          <p>Portfolio Balance</p>
          {pulsarApiQuery.isLoading ? (
            <Skeleton className="h-4 w-14" />
          ) : (
            <p>{formatCurrency(totalAssets.totalAssets)}</p>
          )}
        </div>

        <div className="flex items-center justify-between gap-4 whitespace-nowrap">
          <p className="text-text-secondary">Wallet Tokens</p>

          {pulsarApiQuery.isLoading ? (
            <Skeleton className="h-4 w-24" />
          ) : (
            <p className="text-text-secondary">
              <span className="mr-1 text-text-muted">
                (
                {formatPercentage((totalAssets.totalTokens / totalAssets.totalAssets) * 100, {
                  precision: 2,
                })}
                )
              </span>
              {formatCurrency(totalAssets.totalTokens)}
            </p>
          )}
        </div>

        <div className="flex items-center justify-between gap-4 whitespace-nowrap">
          <p className="text-text-secondary">DeFi Holdings</p>

          {pulsarApiQuery.isLoading ? (
            <Skeleton className="h-4 w-24" />
          ) : (
            <p className="text-text-secondary">
              <span className="mr-1 text-text-muted">
                (
                {formatPercentage(
                  ((totalAssets.totalAssets - totalAssets.totalTokens) / totalAssets.totalAssets) *
                    100,
                  { precision: 2 }
                )}
                )
              </span>
              {formatCurrency(totalAssets.totalAssets - totalAssets.totalTokens)}
            </p>
          )}
        </div>

        <Separator className="my-4" />

        <div className="flex items-center justify-between gap-4 whitespace-nowrap">
          <p className="font-bold">Token Allocation</p>
          <a
            href={`${process.env.NEXT_PUBLIC_PULSAR_BASE_URL}?active=${traderAddress}`}
            target="_blank"
            rel="noopener noreferer"
            className="flex items-center gap-1 text-text-secondary"
          >
            Pulsar Finance
            <ArrowUpRight size={12} />
          </a>
        </div>

        <PieChart
          data={allocation.tokens}
          totalValue={allocation.totalValue}
          isLoading={pulsarApiQuery.isLoading}
        />
      </Wrapper>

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
          {pulsarApiQuery.isLoading ? (
            <Skeleton className="h-4 w-14" />
          ) : (
            <p>{formatPercentage(tierStatsQuery.data?.profit_rate)}</p>
          )}
        </div>
        <div className="flex items-center justify-between gap-4 whitespace-nowrap">
          <p className="text-text-secondary">Followers</p>

          {pulsarApiQuery.isLoading ? (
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
