'use client'

import { useState } from 'react'
import Head from 'next/head'
import { ChevronUp } from 'react-feather'

import { useTraderInsightsQuery } from '../../hooks'

import Filters from './Filters'
import ActivityFeed from './ActivityFeed'
import TradersTable from './TradersTable'
import TraderInsights from './TraderInsights'

import { Filter, Tier } from '../../types'
import { MARKETS, MarketKeys } from '../../constants/markets'

const Dropdown = ({
  children,
  name,
  sub = '',
}: {
  children: React.ReactNode
  name: string
  sub?: string
}) => (
  <div className="relative flex min-h-0 flex-1 flex-col">
    <div className="flex w-full justify-between bg-[#1E2034] px-4 py-2">
      <p>
        {name} <span className="text-text-secondary">{sub}</span>
      </p>

      <ChevronUp size={16} className="stroke-text-secondary" />
    </div>
    <div className="h-full flex-1">{children}</div>
  </div>
)

const Traders = () => {
  const [selectedProtocols, setSelectedProtocols] = useState<MarketKeys[]>(
    Object.values(MARKETS).map((e) => e.key)
  )
  const [filter] = useState<Filter>()
  const [traderAddresses] = useState<string[]>([])

  const traderInsightsQuery = useTraderInsightsQuery(
    Tier.ALL_TIME, // TODO
    selectedProtocols,
    traderAddresses,
    filter
  )

  return (
    <div className="flex h-full w-full">
      <Head>
        <title>Traders</title>
      </Head>

      <TradersTable protocolsState={[selectedProtocols, setSelectedProtocols]} />

      <div className="flex h-full w-full flex-col justify-between">
        <Dropdown name="Filters">
          <Filters selectedProtocols={[selectedProtocols, setSelectedProtocols]} />
        </Dropdown>

        <Dropdown name="Trader Insights" sub="24h">
          <TraderInsights
            tableData={traderInsightsQuery.data}
            isLoading={traderInsightsQuery.isLoading}
          />
        </Dropdown>

        <Dropdown name="Activity Feed">
          <ActivityFeed />
        </Dropdown>
      </div>
    </div>
  )
}

export default Traders
