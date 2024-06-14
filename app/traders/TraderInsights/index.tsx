'use client'

import React, { useState } from 'react'
import { Layout, Table } from 'react-feather'

import { TraderInsights as TraderInsightsType } from '../../../hooks/useTraderInsightsQuery'

import SentimentTable from './SentimentTable'
import TraderInsightsTable from './TraderInsightsTable'
import TraderInsightsTreemap from './TraderInsightsTreemap'
import { TabButton, TabSwitch } from '../../../components/ui'

import { formatAmount, formatPercentage } from '../../../utils/format'
import TradersComparison from './TradersComparison'

const tabs = ['Open Orders', 'Sentiment', 'Breakdown'] as const
type Tab = (typeof tabs)[number]

type Props = {
  tableData?: TraderInsightsType
  isLoading: boolean
}

const TraderInsights = ({ tableData, isLoading }: Props) => {
  const [activeTab, setActiveTab] = useState<Tab>('Open Orders')
  const [activeLayout, setActiveLayout] = useState<'table' | 'treemap'>('table')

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
            <p>Open Interest: {formatAmount(1040000, { shortenLongNumbers: true })}</p>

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
          <>
            <p className="text-text-secondary">
              Short <span className="text-white">{formatPercentage(0)}</span>
            </p>
            <p className="text-text-secondary">
              <span className="text-white">{formatPercentage(80)}</span> {12} Orders
            </p>
          </>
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
