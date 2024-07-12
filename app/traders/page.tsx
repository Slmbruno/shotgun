'use client'

import { useState } from 'react'
import Head from 'next/head'
import { parseAsBoolean, parseAsStringEnum, useQueryStates } from 'nuqs'

import { useTraderInsightsQuery } from '../../hooks/queries'

import Filters from './Filters'
import Favorites from './Favorites'
import ActivityFeed from './ActivityFeed'
import TradersTable from './TradersTable'
import TraderInsights from './TraderInsights'
import Dropdown from '../../components/Dropdown'

import { Tier } from '../../types'
import { MarketKeys } from '../../constants/markets'
import useSettingsStore from '../../stores/useSettingsStore'

const Traders = () => {
  const [selectedProtocols, setSelectedProtocols] = useState<MarketKeys[]>([])

  const filters = useSettingsStore((s) => s.filters)

  const [{ tier, favorites }] = useQueryStates({
    favorites: parseAsBoolean,
    tier: parseAsStringEnum(Object.values(Tier)).withDefault(Tier.TWO_MONTHS),
  })

  const traderInsightsQuery = useTraderInsightsQuery(
    tier,
    selectedProtocols,
    Object.values(filters).filter((filter) => filter.isActive)
  )

  return (
    <div className="flex size-full flex-col">
      <Head>
        <title>Traders</title>
      </Head>

      <div className="flex h-full">
        <div className="flex h-full min-w-0 flex-1">
          <TradersTable protocols={selectedProtocols} />
        </div>

        <div className="flex h-full w-[455px] flex-col border-l border-border-background">
          {favorites ? (
            <Dropdown name="Favorites List">
              <Favorites />
            </Dropdown>
          ) : (
            <Dropdown name="Filters">
              <Filters
                filters={filters}
                selectedProtocols={[selectedProtocols, setSelectedProtocols]}
              />
            </Dropdown>
          )}

          <Dropdown name="Trader Insights" sub="24h">
            <TraderInsights
              tableData={traderInsightsQuery.data}
              isLoading={traderInsightsQuery.isLoading}
            />
          </Dropdown>

          <Dropdown name="Activity Feed">
            <ActivityFeed
              data={traderInsightsQuery.data?.activity_feed}
              isLoading={traderInsightsQuery.isLoading}
            />
          </Dropdown>
        </div>
      </div>
    </div>
  )
}

export default Traders
