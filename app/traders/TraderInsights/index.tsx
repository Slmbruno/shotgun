'use client'

import React, { useMemo, useState } from 'react'
import { Layout, Table } from 'react-feather'

import { useCurrencyFormat } from '../../../hooks'

import SentimentTable from './SentimentTable'
import TradersComparison from './TradersComparison'
import TraderInsightsTable from './TraderInsightsTable'
import TraderInsightsTreemap from './TraderInsightsTreemap'
import { TabButton, TabSwitch } from '../../../components/ui'

import { formatPercentage } from '../../../utils/format'
import { TraderInsights as TraderInsightsType } from '../../../hooks/useTraderInsightsQuery'

const tabs = ['Open Orders', 'Sentiment', 'Breakdown'] as const
type Tab = (typeof tabs)[number]

type Props = {
  tableData?: TraderInsightsType
  isLoading: boolean
}

const TraderInsights = ({ tableData, isLoading }: Props) => {
  const [activeTab, setActiveTab] = useState<Tab>('Open Orders')
  const [activeLayout, setActiveLayout] = useState<'table' | 'treemap'>('table')

  const { formatCurrency } = useCurrencyFormat()

  const { openInterest, longPercentage } = useMemo(() => {
    return {
      openInterest: tableData?.open_trades.reduce((acc, val) => acc + val.size, 0),
      totalVolume: 50 /* row.original.long_total_volume + row.original.short_total_volume, */,
      longPercentage: 50 /* (row.original.long_total_volume * 100) / totalVolume, */,
    }
  }, [tableData])

  return (
    <div className="flex h-full flex-col">
      <div className="flex gap-2 p-3">
        {tabs.map((tab) => (
          <TabButton key={tab} active={activeTab === tab} onClick={() => setActiveTab(tab)}>
            {tab}
          </TabButton>
        ))}
      </div>

      <div className="flex items-center justify-between border-y border-border-background px-3 py-2">
        {activeTab === 'Open Orders' ? (
          <>
            <p>
              Open Interest: {formatCurrency(Number(openInterest), { shortenLongNumbers: true })}
            </p>

            <TabSwitch
              activeTab={activeLayout}
              onChange={setActiveLayout}
              tabs={[
                { label: '', value: 'table', Icon: Table },
                { label: '', value: 'treemap', Icon: Layout },
              ]}
            />
          </>
        ) : activeTab === 'Sentiment' ? (
          <div className="flex w-full flex-col gap-2">
            <div className="flex justify-between">
              {longPercentage > 50 ? (
                <p className="text-text-secondary">
                  Long <span className="text-text">{formatPercentage(longPercentage)}</span>
                </p>
              ) : (
                <p className="text-text-secondary">
                  Short <span className="text-text">{formatPercentage(100 - longPercentage)}</span>
                </p>
              )}
              <p className=""> Open Orders</p>
            </div>
            <div className="flex h-1 w-full gap-1 rounded-3xl bg-[#C46363]">
              <div
                className="h-full rounded-3xl bg-[#539A67]"
                style={{ width: `${longPercentage}%` }}
              />
            </div>
          </div>
        ) : (
          <p className="w-full text-center text-text-muted">Long Traders vs Short Traders</p>
        )}
      </div>

      {activeTab === 'Open Orders' ? (
        <div className="flex-1 overflow-y-scroll">
          {activeLayout === 'table' ? (
            <TraderInsightsTable tableData={tableData?.open_trades} isLoading={isLoading} />
          ) : (
            <TraderInsightsTreemap data={tableData?.open_trades} />
          )}
        </div>
      ) : activeTab === 'Sentiment' ? (
        <SentimentTable tableData={tableData?.global_stats} isLoading={isLoading} />
      ) : (
        <TradersComparison data={tableData?.avg_stats} isLoading={isLoading} />
      )}
    </div>
  )
}

export default TraderInsights
