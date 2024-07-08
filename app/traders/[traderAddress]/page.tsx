'use client'

import React, { useMemo, useState } from 'react'
import Link from 'next/link'
import Head from 'next/head'
import Identicon from 'react-identicons'
import { useParams } from 'next/navigation'
import { parseAsStringEnum, useQueryState } from 'nuqs'
import { ArrowLeft, Copy, Share2, Star } from 'react-feather'

import { useTierStatsQuery, useTraderGeneralStatsQuery, useTraderTimeSeries } from '../hooks'

import {
  Select,
  SelectItem,
  SelectValue,
  SelectGroup,
  SelectTrigger,
  SelectContent,
} from '../../../components/ui/Select'
import PolarChart from './PolarChart'
import ActivityFeed from '../ActivityFeed'
import Loading from '../../../components/Loading'
import TraderStatsTable from './TraderStatsTable'
import TraderOrdersTable from './TraderOrdersTable'
import Dropdown from '../../../components/Dropdown'
import LineChart from '../../../components/LineChart'
import { Cell } from '../../../components/tableCells'
import { Image, Skeleton, TabSwitch } from '../../../components/ui'
import { Tooltip, TooltipContent, TooltipTrigger } from '../../../components/ui/Tooltip'

import { Tier } from '../../../types'
import { formatAddress } from '../../../utils/format'
import { MARKETS, MarketKeys } from '../../../constants/markets'
import { copyClipboard, getTimeDifference } from '../../../utils'
import { mapTimeSeriesData } from '../../../utils/timeSeries'

const RankingTag = ({ isLoading, value }: { isLoading: boolean; value?: number }) => {
  let placement = ''

  if (value === 1) {
    placement = 'st'
  } else if (value === 2) {
    placement = 'nd'
  } else if (value === 3) {
    placement = 'rd'
  } else {
    placement = 'th'
  }

  if (isLoading) {
    return <Skeleton />
  }

  if (!value) {
    return <p className="text-text-muted">N / A</p>
  }

  return (
    <p className="text-loss-focus">
      {value}
      <sup>{placement}</sup>
    </p>
  )
}

interface WrapperProps {
  label: string
  isLoading: boolean
  children: React.ReactNode
}

const Wrapper = ({ isLoading, children, label }: WrapperProps) => (
  <div>
    <div className="text-lg">{isLoading ? <Skeleton /> : children}</div>
    <p className="text-sm text-text-secondary">{label}</p>
  </div>
)

const TraderPage = () => {
  const [activeTab, setActiveTab] = useState<'Perps' | 'Spot'>('Perps')

  const { traderAddress } = useParams<{ traderAddress: string }>() //protocol???

  const [protocol, setProtocol] = useQueryState(
    'protocol',
    parseAsStringEnum(Object.values(MarketKeys))
  )

  const generalStatsQuery = useTraderGeneralStatsQuery(traderAddress, protocol)
  const tierStatsQuery = useTierStatsQuery(traderAddress, protocol, Tier.ALL_TIME)
  const timeSeriesQuery = useTraderTimeSeries(traderAddress, protocol, Tier.ALL_TIME)

  const timeSeriesData = useMemo(() => {
    if (!timeSeriesQuery.data || timeSeriesQuery.isLoading) return []

    return mapTimeSeriesData(Object.entries(timeSeriesQuery.data.timeseries || {}))
  }, [timeSeriesQuery.data, timeSeriesQuery.isLoading])

  if (!protocol) return null

  return (
    <div className="flex size-full">
      <Head>
        <title>{formatAddress(traderAddress)}</title>
      </Head>

      <div className="flex h-full w-[70%] flex-col px-8 py-5">
        <div className="mb-4 flex items-center justify-between">
          <Link
            href="/traders"
            className="flex cursor-pointer items-center gap-3 text-text-secondary hover:text-text"
          >
            <ArrowLeft className="size-4" />
            <p className="text-sm font-medium">Explore Traders</p>
          </Link>

          <TabSwitch
            activeTab={activeTab}
            tabs={[
              { value: 'Perps', label: 'Perps' },
              { value: 'Spot', label: 'Spot' },
            ]}
            role="perps"
            onChange={setActiveTab}
          />
        </div>

        <div className="mb-4 flex items-center gap-4">
          <div className="grid h-10 w-10 place-items-center overflow-hidden rounded-full border-[2px] border-border-secondary">
            <Identicon string={traderAddress} size={40} />
          </div>
          <p className="text-2xl">{formatAddress(traderAddress)}</p>

          <div className="flex items-center gap-2">
            <Tooltip>
              <TooltipTrigger asChild>
                <button className="group p-[10px]" onClick={() => copyClipboard(traderAddress)}>
                  <Copy size={20} className="stroke-text-muted group-hover:stroke-text" />
                </button>
              </TooltipTrigger>

              <TooltipContent>
                <p>Copy</p>
              </TooltipContent>
            </Tooltip>

            <Tooltip>
              <TooltipTrigger asChild>
                <button className="group p-[10px]" onClick={() => {}}>
                  <Star size={20} className="stroke-text-muted group-hover:stroke-text" />
                </button>
              </TooltipTrigger>

              <TooltipContent>
                <p>Add / Remove Favorite</p>
              </TooltipContent>
            </Tooltip>

            <Tooltip>
              <TooltipTrigger asChild>
                <button className="group p-[10px]" onClick={() => copyClipboard(traderAddress)}>
                  <Share2 size={20} className="stroke-text-muted group-hover:stroke-text" />
                </button>
              </TooltipTrigger>

              <TooltipContent>
                <p>Share</p>
              </TooltipContent>
            </Tooltip>

            <Select value={protocol} onValueChange={(val: MarketKeys) => setProtocol(val)}>
              <SelectTrigger size="sm">
                <div className="flex items-center gap-2">
                  <Image
                    alt=""
                    src={MARKETS[protocol].image}
                    width={16}
                    height={16}
                    className="rounded-full"
                  />
                  <SelectValue />
                </div>
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  {Object.values(MarketKeys)?.map((entry, idx) => (
                    <div key={idx} className="flex items-center gap-2">
                      <Image
                        alt=""
                        src={MARKETS[entry].image}
                        width={16}
                        height={16}
                        className="rounded-full"
                      />
                      <SelectItem value={entry}>{entry}</SelectItem>
                    </div>
                  ))}
                </SelectGroup>
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="mb-8 flex w-full justify-evenly gap-6 rounded-xl border border-[#1E2034] bg-[#171926] p-4">
          <div className="flex items-center gap-3">
            <Wrapper label="PnL" isLoading={tierStatsQuery.isLoading}>
              <div className="flex items-center gap-3">
                <Cell className="text-lg" value={tierStatsQuery.data?.pnl} />
              </div>
            </Wrapper>

            <div className="grid h-12 w-28 place-content-center">
              <LineChart data={timeSeriesData} axes={false} />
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
              <p className="text-text-muted">N / A</p>
            )}
          </Wrapper>

          <div className="h-full w-px bg-border-secondary" />

          <Wrapper label="Runtime" isLoading={generalStatsQuery.isLoading}>
            {generalStatsQuery.data?.first_open_trade ? (
              getTimeDifference(generalStatsQuery.data?.first_open_trade)
            ) : (
              <p className="text-text-muted">N / A</p>
            )}
          </Wrapper>

          <div className="h-full w-px bg-border-secondary" />

          <Wrapper label="Last Trade" isLoading={generalStatsQuery.isLoading}>
            {generalStatsQuery.data?.first_open_trade ? (
              getTimeDifference(generalStatsQuery.data?.last_closed_trade)
            ) : (
              <p className="text-text-muted">N / A</p>
            )}
          </Wrapper>

          <div className="h-full w-px bg-border-secondary" />

          <Wrapper label="Followers" isLoading={generalStatsQuery.isLoading}>
            <p className="text-text-muted">N / A</p>
          </Wrapper>
        </div>

        <div className="mb-8">
          <h2 className="mb-4 text-base font-semibold">Orders</h2>
          <TraderOrdersTable address={traderAddress} protocol={protocol} />
        </div>

        <div>
          <h2 className="mb-4 text-base font-semibold">Global Statistics</h2>
          <TraderStatsTable />
        </div>
      </div>

      <div className="flex h-full w-[30%] flex-col border-l border-border-background">
        <Dropdown name="Rank">
          <div className="flex border-b border-border-background">
            <div className="flex flex-1 justify-between border-r border-border-background px-4 py-3">
              <p className="text-text-secondary">Platform</p>
              <div className="flex items-center gap-1">
                <Image
                  className="size-4 shrink-0 rounded-full"
                  src={MARKETS[protocol].image}
                  alt=""
                />
                <p>{MARKETS[protocol].name}</p>
              </div>
            </div>
            <div className="flex flex-1 justify-between px-4 py-3">
              <p className="text-text-secondary">Total Traders</p>
              <p>{generalStatsQuery.data?.trader_comparisons.total_traders || 'N / A'}</p>
            </div>
          </div>
          <div className="flex justify-between border-b border-border-background px-4 py-3">
            <p className="text-text-secondary">PnL</p>
            <RankingTag
              isLoading={generalStatsQuery.isLoading}
              value={generalStatsQuery.data?.trader_comparisons.pnl}
            />
          </div>
          <div className="flex justify-between border-b border-border-background px-4 py-3">
            <p className="text-text-secondary">ROI</p>
            <RankingTag
              isLoading={generalStatsQuery.isLoading}
              value={generalStatsQuery.data?.trader_comparisons.roi}
            />
          </div>
          <div className="flex justify-between border-b border-border-background px-4 py-3">
            <p className="text-text-secondary">Win Rate</p>
            <RankingTag
              isLoading={generalStatsQuery.isLoading}
              value={generalStatsQuery.data?.trader_comparisons.win_rate}
            />
          </div>

          <div className="relative grid size-96 w-full flex-1 place-content-center">
            {generalStatsQuery.data ? (
              <>
                <div className="absolute left-1/2 top-1/2 size-60 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(50%_50%_at_50%_50%,_rgba(110,_122,_173,_0.3)_0%,_rgba(19,_21,_32,_0)_100%)]" />

                <PolarChart
                  data={[
                    {
                      //TODO
                      value:
                        100 -
                        (generalStatsQuery.data.trader_comparisons.pnl /
                          generalStatsQuery.data.trader_comparisons.total_traders) *
                          100,
                      label: 'PNL',
                    },
                    {
                      value:
                        100 -
                        (generalStatsQuery.data.trader_comparisons.roi /
                          generalStatsQuery.data.trader_comparisons.total_traders) *
                          100,
                      label: 'ROI',
                    },
                    {
                      value:
                        100 -
                        (generalStatsQuery.data.trader_comparisons.win_rate /
                          generalStatsQuery.data.trader_comparisons.total_traders) *
                          100,
                      label: 'Win Rate',
                    },
                  ]}
                />
              </>
            ) : (
              <Loading />
            )}
          </div>
        </Dropdown>

        <Dropdown name="Activity Feed">
          <ActivityFeed />
        </Dropdown>
      </div>
    </div>
  )
}

export default TraderPage
