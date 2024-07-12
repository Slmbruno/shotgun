'use client'

import { useState } from 'react'
import Head from 'next/head'
import { parseAsBoolean, parseAsStringEnum, useQueryStates } from 'nuqs'

import { useTraderInsightsQuery } from '../../hooks/queries'

import Filters from './Filters'
import ActivityFeed from './ActivityFeed'
import TradersTable from './TradersTable'
import TraderInsights from './TraderInsights'

import { Tier } from '../../types'
import Dropdown from '../../components/Dropdown'
import useSettingsStore from '../../stores/useSettingsStore'
import { MarketKeys } from '../../constants/markets'

const Traders = () => {
  const [selectedProtocols, setSelectedProtocols] = useState<MarketKeys[]>([])

  const filters = useSettingsStore((s) => s.filters)

  const [traderAddresses] = useState<string[]>([])

  const [{ tier, favorites }] = useQueryStates({
    favorites: parseAsBoolean,
    tier: parseAsStringEnum(Object.values(Tier)).withDefault(Tier.TWO_MONTHS),
  })

  const traderInsightsQuery = useTraderInsightsQuery(
    tier,
    selectedProtocols,
    traderAddresses,
    Object.values(filters).filter((filter) => filter.isActive)
  )

  console.log(traderInsightsQuery.data)

  return (
    <div className="flex size-full flex-col">
      <Head>
        <title>Traders</title>
      </Head>

      <div className="flex h-full">
        <div className="flex h-full w-[70%]">
          <TradersTable protocols={selectedProtocols} />
        </div>

        <div className="flex h-full w-[30%] flex-col border-l border-border-background">
          {!favorites && (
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
