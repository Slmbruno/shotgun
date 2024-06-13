'use client'

import Head from 'next/head'
import { ChevronUp } from 'react-feather'

import TradersTable from './TradersTable'
import ActivityFeed from './ActivityFeed'

const Dropdown = ({
  children,
  name,
  sub = '',
}: {
  children: React.ReactNode
  name: string
  sub?: string
}) => (
  <div className="flex-1">
    <div className="flex w-full justify-between bg-[#1E2034] px-4 py-2">
      <p>
        {name} <span className="text-text-secondary">{sub}</span>
      </p>

      <ChevronUp size={16} className="stroke-text-secondary" />
    </div>

    {children}
  </div>
)

const Traders = () => {
  return (
    <div className="flex h-full w-full">
      <Head>
        <title>Traders</title>
      </Head>

      <TradersTable />

      <div className="flex h-full w-full flex-col justify-between">
        <Dropdown name="Filters">
          <p></p>
        </Dropdown>

        <Dropdown name="Trader Insights">
          <p></p>
        </Dropdown>

        <Dropdown name="Activity Feed">
          <ActivityFeed />
        </Dropdown>
      </div>
    </div>
  )
}

export default Traders
