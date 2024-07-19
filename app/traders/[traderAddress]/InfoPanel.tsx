import React from 'react'
import { useParams } from 'next/navigation'
import { parseAsStringEnum, useQueryState } from 'nuqs'

import { useTraderGeneralStatsQuery } from '../hooks'

import PolarChart from './PolarChart'
import Loading from '../../loading'
import ActivityFeed from '../ActivityFeed'
import Dropdown from '../../../components/Dropdown'
import { Image, Skeleton } from '../../../components/ui'

import { MarketKeys, MARKETS } from '../../../constants/markets'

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

const InfoPanel = () => {
  const { traderAddress } = useParams<{ traderAddress: string }>() //TODO: duplicated on page???
  const [protocol] = useQueryState('protocol', parseAsStringEnum(Object.values(MarketKeys)))

  const generalStatsQuery = useTraderGeneralStatsQuery(traderAddress, protocol)

  return (
    <div className="flex h-full w-[455px] flex-col border-l border-border-background">
      <Dropdown name="Rank">
        <div className="flex border-b border-border-background">
          <div className="flex flex-1 justify-between border-r border-border-background px-4 py-3">
            <p className="text-text-secondary">Platform</p>
            <div className="flex items-center gap-1">
              {protocol && (
                <>
                  <Image
                    className="size-4 shrink-0 rounded-full"
                    src={MARKETS[protocol].image}
                    alt=""
                  />
                  <p>{MARKETS[protocol].name}</p>
                </>
              )}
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
        <ActivityFeed data={[]} isLoading={false} />
      </Dropdown>
    </div>
  )
}

export default InfoPanel
