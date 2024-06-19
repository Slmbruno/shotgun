'use client'

import { useState } from 'react'
import Head from 'next/head'
import { ChevronUp } from 'react-feather'
import { AnimatePresence, motion } from 'framer-motion'

import { useTraderInsightsQuery } from '../../hooks/queries'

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
}) => {
  const [showDropdown, setShowDropdown] = useState(true)

  return (
    <div className="relative flex min-h-0 flex-1 flex-col">
      <div
        onClick={() => setShowDropdown(!showDropdown)}
        className="flex w-full cursor-pointer justify-between border-y border-border-background bg-[#1E2034] px-4 py-2"
      >
        <p>
          {name} <span className="text-text-secondary">{sub}</span>
        </p>

        <div className="grid content-center p-1">
          <AnimatePresence>
            <motion.div
              initial={{ rotate: 0, transformOrigin: 'center' }}
              animate={{ rotate: showDropdown ? 0 : 180 }}
              transition={{ duration: 0.2 }}
              style={{ display: 'inline-block' }}
            >
              <ChevronUp size={16} className="stroke-text-secondary" />
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      <AnimatePresence>
        {showDropdown && (
          <motion.div
            initial="collapsed"
            animate="open"
            exit="collapsed"
            variants={{
              open: { height: 'auto', opacity: 1 },
              collapsed: { height: 0, opacity: 0 },
            }}
            transition={{ duration: 0.2 }}
            className="custom-scrollbar min-h-0 flex-1 overflow-auto"
          >
            {children}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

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

      <div className="flexh-full w-[75%]">
        <TradersTable protocolsState={[selectedProtocols, setSelectedProtocols]} />
      </div>

      <div className="flex h-full w-[25%] flex-col">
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
