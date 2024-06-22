'use client'

import React, { useState } from 'react'
import Link from 'next/link'
import Head from 'next/head'
import Identicon from 'react-identicons'
import { useParams } from 'next/navigation'
import Skeleton from 'react-loading-skeleton'
import { ArrowLeft, Copy, Share2, Star } from 'react-feather'
import { parseAsStringEnum, useQueryState } from 'nuqs'

import { useTierStatsQuery, useTraderGeneralStatsQuery } from '../hooks'

import Cell from '../../../components/Cell'
import ActivityFeed from '../ActivityFeed'
import TraderStatsTable from './TraderStatsTable'
import TraderOrdersTable from './TraderOrdersTable'
import Dropdown from '../../../components/Dropdown'
import { Image, TabSwitch } from '../../../components/ui'

import { Tier } from '../../../types'
import CHAINS from '../../../constants/chains'
import { formatAddress } from '../../../utils/format'
import { MARKETS, MarketKeys } from '../../../constants/markets'
import { copyClipboard, getTimeDifference } from '../../../utils'
import { Tooltip, TooltipContent, TooltipTrigger } from '../../../components/ui/Tooltip'
import PolarChart from './PolarChart'

const PlacementTag = ({ value }: { value: number }) => {
  let placement = ''

  if (value === 1) {
    placement === 'st'
  } else if (value === 2) {
    placement === 'nd'
  } else if (value === 3) {
    placement === 'rd'
  } else {
    placement = 'th'
  }

  return (
    <p>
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
    <div className="text-lg">{isLoading ? <Skeleton width={60} /> : children}</div>
    <p className="text-sm text-text-secondary">{label}</p>
  </div>
)

const TraderPage = () => {
  const [activeTab, setActiveTab] = useState<'Perps' | 'Spot'>('Perps')

  const { traderAddress } = useParams<{ traderAddress: string }>() //protocol???

  const [protocol] = useQueryState('protocol', parseAsStringEnum(Object.values(MarketKeys)))

  const { data: generalStats, isLoading: isGeneralStatsLoading } = useTraderGeneralStatsQuery(
    traderAddress,
    protocol
  )

  const { data: allTimeData, isLoading: isAllTimeDataLoading } = useTierStatsQuery(
    traderAddress,
    Tier.ALL_TIME,
    protocol
  )

  if (!protocol) return null

  return (
    <div className="flex h-full w-full">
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
          <p className="text-2xl">{formatAddress(traderAddress, true)}</p>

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

            <div className="ml-2 flex items-center gap-2 text-xs">
              <Image
                alt=""
                src={MARKETS[protocol].image}
                width={16}
                height={16}
                className="rounded-full"
              />
              <p className="text-text-secondary">{MARKETS[protocol].name}</p>
              <p className="leading-none text-text-muted">
                {CHAINS[MARKETS[protocol].chain]?.name}
              </p>
            </div>
          </div>
        </div>

        <div className="mb-8 grid w-full grid-cols-6 gap-6 rounded-xl border border-[#1E2034] bg-[#171926] p-4">
          <Wrapper label="PnL" isLoading={isAllTimeDataLoading}>
            <Cell className="text-lg" value={allTimeData?.pnl} />
          </Wrapper>

          <Wrapper label="ROI" isLoading={isAllTimeDataLoading}>
            <Cell percentage className="text-lg" value={allTimeData?.roi} />
          </Wrapper>

          <Wrapper label="Win Rate" isLoading={isAllTimeDataLoading}>
            <Cell
              percentage
              className="text-lg"
              value={
                allTimeData?.wins && allTimeData?.trade_count
                  ? (allTimeData?.wins / allTimeData?.trade_count) * 100
                  : null
              }
            />
          </Wrapper>

          <Wrapper label="Total Orders" isLoading={isAllTimeDataLoading}>
            {allTimeData?.trade_count ? (
              allTimeData.trade_count
            ) : (
              <p className="text-text-muted">N / A</p>
            )}
          </Wrapper>

          <Wrapper label="Runtime" isLoading={isGeneralStatsLoading}>
            {generalStats?.first_open_trade ? (
              getTimeDifference(generalStats?.first_open_trade)
            ) : (
              <p className="text-text-muted">N / A</p>
            )}
          </Wrapper>

          <Wrapper label="Last Trade" isLoading={isGeneralStatsLoading}>
            {generalStats?.first_open_trade ? (
              getTimeDifference(generalStats?.last_closed_trade)
            ) : (
              <p className="text-text-muted">N / A</p>
            )}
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
        {generalStats?.trader_comparisons && (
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
                <p>{generalStats?.trader_comparisons.total_traders}</p>
              </div>
            </div>
            <div className="flex justify-between border-b border-border-background px-4 py-3">
              <p className="text-text-secondary">ROI</p>
              <PlacementTag value={generalStats?.trader_comparisons.roi} />
            </div>
            <div className="flex justify-between border-b border-border-background px-4 py-3">
              <p className="text-text-secondary">Win Rate</p>
              <PlacementTag value={generalStats?.trader_comparisons.win_rate} />
            </div>
            <div className="flex justify-between border-b border-border-background px-4 py-3">
              <p className="text-text-secondary">Avg. Leverage</p>
              <PlacementTag value={generalStats?.trader_comparisons.avg_leverage} />
            </div>
            <div className="flex justify-between border-b border-border-background px-4 py-3">
              <p className="text-text-secondary">Avg. Volume</p>
              <PlacementTag value={generalStats?.trader_comparisons.avg_volume} />
            </div>

            <PolarChart />
          </Dropdown>
        )}

        <Dropdown name="Activity Feed">
          <ActivityFeed />
        </Dropdown>
      </div>
    </div>
  )
}

export default TraderPage
