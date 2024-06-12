'use client'

import Head from 'next/head'
import {
  parseAsBoolean,
  parseAsInteger,
  useQueryStates,
  parseAsStringEnum,
  parseAsStringLiteral,
} from 'nuqs'
import { AnimatePresence, motion } from 'framer-motion'

import { HEADER_HEIGHT } from '../constants'
import { SortDir, Tier, TradeStatus } from '../types'

const tabs = ['Traders', 'Orders', 'Markets'] as const

function TradersExplorer() {
  const [{ activeTab }] = useQueryStates({
    activeTab: parseAsStringLiteral(tabs).withDefault('Traders'),
    openOrders: parseAsBoolean,
    tier: parseAsStringEnum(Object.values(Tier)),
    page: parseAsInteger,
    pageSize: parseAsInteger,
    sortBy: parseAsStringLiteral([
      //TODO: find better typing solution
      'first_open_trade',
      'last_closed_trade',
      'pnl',
      'avg_volume',
      'roi',
      'trade_count',
      'win_rate',
      'avg_leverage',
      'max_drawdown',
      //
      'open_block_time',
      'size',
    ]),
    sortDir: parseAsStringLiteral(Object.values(SortDir)),
    ordersTab: parseAsStringLiteral(Object.values(TradeStatus)),
    marketsTab: parseAsStringLiteral(['tokens', 'protocols']),
  })

  return (
    <div className="relative" style={{ height: `calc(100vh - ${HEADER_HEIGHT}px)` }}>
      <Head>
        <title>Traders</title>
      </Head>

      <div className="flex h-full flex-col">
        {/* <UnderlineTab
          activeTab={activeTab}
          onChange={(val) =>
            setParams({
              activeTab: val,
              marketsTab: null,
              ordersTab: null,
              page: null,
              tier: null,
              sortBy: null,
              sortDir: null,
              pageSize: null,
              openOrders: null,
            })
          }
          tabs={tabs.map((tab) => ({ label: tab, value: tab }))}
        /> */}

        <div className="grid h-full min-h-0 px-4 py-6">
          <div className="flex h-full min-h-0 w-full min-w-0 flex-1 gap-4 overflow-clip">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeTab}
                exit={{ opacity: 0, x: -50 }}
                animate={{ opacity: 1, x: 0 }}
                initial={{ opacity: 0, x: 50 }}
                transition={{ duration: 0.2 }}
                className="flex min-w-0 flex-1 flex-col"
              >
                {/* {activeTab === 'Traders' ? (
                  <TradersTable />
                ) : activeTab === 'Orders' ? (
                  <TradesTable />
                ) : (
                  <MarketsTable />
                )} */}
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  )
}

export default TradersExplorer
