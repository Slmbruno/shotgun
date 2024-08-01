'use client'

import React, { useMemo, useState } from 'react'
import { Layout, Table } from 'react-feather'

import SentimentTable from './SentimentTable'
import TradersComparison from './TradersComparison'
import TraderInsightsTable from './TraderInsightsTable'
import TraderInsightsTreemap from './TraderInsightsTreemap'
import { TabButton, TabSwitch } from '../../../components/ui'

import { formatPercentage } from '../../../utils/format'
import { TraderInsights as TraderInsightsType } from '../../../types'
import { cn } from '../../../utils'
import { useIsDesktop } from '../../../hooks'

const tabs = ['Top Open Orders', 'Sentiment', 'Breakdown'] as const
type Tab = (typeof tabs)[number]

type Props = {
  tableData?: TraderInsightsType
  isLoading: boolean
}

const TraderInsights = ({ tableData, isLoading }: Props) => {
  const [activeTab, setActiveTab] = useState<Tab>('Top Open Orders')
  const [activeLayout, setActiveLayout] = useState<'table' | 'treemap'>('table')

  const isDesktop = useIsDesktop()

  const { bullSentiment, shortSentiment } = useMemo(() => {
    let shortVolume = 0
    let longVolume = 0

    tableData?.global_stats.forEach((entry) => {
      shortVolume += entry.short_total_volume
      longVolume += entry.long_total_volume
    })

    return {
      bullSentiment: (longVolume / (longVolume + shortVolume)) * 100,
      shortSentiment: (shortVolume / (longVolume + shortVolume)) * 100,
    }
  }, [tableData?.global_stats])

  return (
    <div className="flex size-full flex-col">
      <div className="flex h-14 items-center justify-between px-3">
        <div className="flex gap-2">
          {tabs.map((tab) => (
            <TabButton key={tab} active={activeTab === tab} onClick={() => setActiveTab(tab)}>
              {tab}
            </TabButton>
          ))}
        </div>

        {activeTab === 'Top Open Orders' && isDesktop && (
          <TabSwitch
            role="trader_insights_table"
            activeTab={activeLayout}
            onChange={setActiveLayout}
            tabs={[
              { label: '', value: 'table', Icon: Table },
              { label: '', value: 'treemap', Icon: Layout },
            ]}
          />
        )}
      </div>

      {activeTab !== 'Top Open Orders' && (
        <div className="flex items-center justify-between border-y border-border-background px-3 py-2">
          {activeTab === 'Sentiment' ? (
            <div className="flex w-full items-center gap-3">
              <p className="whitespace-nowrap text-text-secondary">
                Bulls <span className="text-text">{formatPercentage(bullSentiment)}</span>
              </p>

              <div className="flex h-2 w-full gap-1 rounded-3xl bg-[#C46363]">
                <div
                  className="h-full rounded-3xl bg-[#539A67]"
                  style={{ width: `${bullSentiment}%` }}
                />
              </div>

              <p className="whitespace-nowrap text-text-secondary">
                <span className="text-text">{formatPercentage(shortSentiment)}</span> Bears
              </p>
            </div>
          ) : (
            <p className="w-full text-center text-text-muted">Long Traders vs Short Traders</p>
          )}
        </div>
      )}

      {activeTab === 'Top Open Orders' ? (
        <div
          className={cn(
            'h-full border-t border-border-background',
            activeLayout === 'table' ? 'custom-scrollbar overflow-y-scroll' : ''
          )}
        >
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
