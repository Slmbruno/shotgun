'use client'

import React, { useState } from 'react'
import { Layout, Table } from 'react-feather'

import { TabButton, TabSwitch } from '../../components/ui'
import { formatAmount } from '../../utils/format'
import TraderInsightsTable from './TraderInsightsTable'
import TraderInsightsTreemap from './TraderInsightsTable/TraderInsightsTreemap'
import { TraderInsights as TraderInsightsType } from '../../hooks/useTraderInsightsQuery'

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
        <p>Open Interest: {formatAmount(1040000, { shortenLongNumbers: true })}</p>

        <TabSwitch
          activeTab={activeLayout}
          onChange={setActiveLayout}
          tabs={[
            { label: '', value: 'table', Icon: Table },
            { label: '', value: 'treemap', Icon: Layout },
          ]}
        />
      </div>

      <div className="flex-1 overflow-y-scroll">
        {activeLayout === 'table' ? (
          <TraderInsightsTable tableData={tableData?.open_trades} isLoading={isLoading} />
        ) : (
          <TraderInsightsTreemap data={tableData?.open_trades} />
        )}
      </div>
    </div>
  )
}

export default TraderInsights
