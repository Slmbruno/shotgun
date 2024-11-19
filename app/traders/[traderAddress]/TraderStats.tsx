import React, { useMemo } from "react"

import { useIsDesktop } from "../../../hooks"
import { useTierStatsQuery, useTraderTimeSeries } from "../hooks"

import LineChart from "../../../components/LineChart"
import { Cell } from "../../../components/tableCells"
import { Skeleton } from "../../../components/ui"
import Loader from "~/components/Loader"

import { ProtocolKeys } from "../../../constants/protocols"
import { Tier } from "../../../types"
import { getTimeDifference } from "../../../utils"
import { formatPercentage } from "../../../utils/format"
import { mapTimeSeriesData } from "../../../utils/timeSeries"

interface WrapperProps {
  label: string
  isLoading: boolean
  children: React.ReactNode
}

const Wrapper = ({ isLoading, children, label }: WrapperProps) => (
  <div>
    <div className="lg:text-lg">{isLoading ? <Skeleton /> : children}</div>
    <p className="text-xs text-text-secondary lg:text-sm">{label}</p>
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

  const timeSeriesData = useMemo(() => {
    if (!timeSeriesQuery.data || timeSeriesQuery.isLoading) return []

    return mapTimeSeriesData(Object.entries(timeSeriesQuery.data.timeseries || {}))
  }, [timeSeriesQuery.data, timeSeriesQuery.isLoading])

  if (isDesktop)
    return (
      <div className="mb-8 flex w-full justify-evenly gap-6 rounded-xl border border-[#1E2034] bg-gradient-to-r from-[rgba(255,255,255,0.04)] to-[rgba(255,255,255,0.1)] p-4">
        <div className="flex items-center gap-3">
          <Wrapper label="PnL" isLoading={tierStatsQuery.isLoading}>
            <div className="flex items-center gap-3">
              <Cell className="text-lg" value={tierStatsQuery.data?.pnl} />
            </div>
          </Wrapper>

          <div className="grid h-12 w-28 place-content-center">
            {timeSeriesQuery.isLoading ? (
              <Loader size={24} />
            ) : (
              <LineChart data={timeSeriesData} axes={false} zoom={false} />
            )}
          </div>
        </div>

        <div className="h-full w-px bg-border-secondary" />

        <Wrapper label="ROI" isLoading={tierStatsQuery.isLoading}>
          <Cell percentage className="text-lg" value={tierStatsQuery.data?.roi} />
        </Wrapper>

        <div className="h-full w-px bg-border-secondary" />

        <Wrapper label="Win Rate" isLoading={tierStatsQuery.isLoading}>
          <Cell
            percentage
            className="text-lg"
            value={
              tierStatsQuery.data?.wins && tierStatsQuery.data?.trade_count
                ? (tierStatsQuery.data?.wins / tierStatsQuery.data?.trade_count) * 100
                : null
            }
          />
        </Wrapper>

        <div className="h-full w-px bg-border-secondary" />

        <Wrapper label="Total Orders" isLoading={tierStatsQuery.isLoading}>
          {tierStatsQuery.data?.trade_count ? (
            tierStatsQuery.data.trade_count
          ) : (
            <p className="text-text-muted">--/--</p>
          )}
        </Wrapper>

        <div className="h-full w-px bg-border-secondary" />

        <Wrapper label="Runtime" isLoading={tierStatsQuery.isLoading}>
          {tierStatsQuery.data?.first_open_trade ? (
            getTimeDifference(tierStatsQuery.data?.first_open_trade)
          ) : (
            <p className="text-text-muted">--/--</p>
          )}
        </Wrapper>

        <div className="h-full w-px bg-border-secondary" />

        <Wrapper label="Last Trade" isLoading={tierStatsQuery.isLoading}>
          {tierStatsQuery.data?.first_open_trade ? (
            getTimeDifference(tierStatsQuery.data?.last_closed_trade)
          ) : (
            <p className="text-text-muted">--/--</p>
          )}
        </Wrapper>

        <div className="h-full w-px bg-border-secondary" />

        <Wrapper label="Followers" isLoading={tierStatsQuery.isLoading}>
          <p>{tierStatsQuery.data?.number_followers}</p>
        </Wrapper>
      </div>
    )

  return (
    <div className="flex flex-col p-4">
      <div className="mb-3 flex items-center justify-between">
        <Wrapper label="PnL" isLoading={tierStatsQuery.isLoading}>
          <div className="flex items-center gap-3">
            <Cell className="lg:text-lg" value={tierStatsQuery.data?.pnl} />
          </div>
        </Wrapper>

        <div className="grid h-12 w-28 place-content-center">
          {timeSeriesQuery.isLoading ? (
            <Loader />
          ) : (
            <LineChart data={timeSeriesData} axes={false} />
          )}
        </div>
      </div>

      <div className="grid grid-cols-3">
        <Wrapper label="ROI" isLoading={tierStatsQuery.isLoading}>
          <p>{formatPercentage(tierStatsQuery.data?.roi)}</p>
        </Wrapper>

        <Wrapper label="Win Rate" isLoading={tierStatsQuery.isLoading}>
          <p>
            {formatPercentage(
              tierStatsQuery.data?.wins && tierStatsQuery.data?.trade_count
                ? (tierStatsQuery.data?.wins / tierStatsQuery.data?.trade_count) * 100
                : null
            )}
          </p>
        </Wrapper>

        <Wrapper label="Total Orders" isLoading={tierStatsQuery.isLoading}>
          {tierStatsQuery.data?.trade_count ? (
            tierStatsQuery.data.trade_count
          ) : (
            <p className="text-text-muted">--/--</p>
          )}
        </Wrapper>

        <Wrapper label="Runtime" isLoading={tierStatsQuery.isLoading}>
          {tierStatsQuery.data?.first_open_trade ? (
            getTimeDifference(tierStatsQuery.data?.first_open_trade)
          ) : (
            <p className="text-text-muted">--/--</p>
          )}
        </Wrapper>

        <Wrapper label="Last Trade" isLoading={tierStatsQuery.isLoading}>
          {tierStatsQuery.data?.first_open_trade ? (
            getTimeDifference(tierStatsQuery.data?.last_closed_trade)
          ) : (
            <p className="text-text-muted">--/--</p>
          )}
        </Wrapper>

        <Wrapper label="Followers" isLoading={tierStatsQuery.isLoading}>
          <p>{tierStatsQuery.data?.number_followers}</p>
        </Wrapper>
      </div>
    </div>
  )
}

export default TraderStats
