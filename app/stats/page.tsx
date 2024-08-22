'use client'

import Head from 'next/head'
import { useState } from 'react'
import { parseAsStringEnum, useQueryState } from 'nuqs'

import {
  Select,
  SelectItem,
  SelectValue,
  SelectTrigger,
  SelectContent,
} from '../../components/ui/Select'
import Chart from '../referral/ReferralsChart'
import { TabSwitch } from '../../components/ui'

import { Tier, tierLabelMap } from '../../types'

const GraphCard = ({
  title,
  subtitle,
  children,
}: {
  title: string
  subtitle: string
  children?: React.ReactNode
}) => (
  <div className="rounded-2xl border border-border-background p-4">
    <h2 className="mb-2 text-base">{title}</h2>
    <p className="mb-6 text-text-secondary">{subtitle}</p>
    {children}
  </div>
)

function Referral() {
  const [activeTab, setActiveTab] = useState<'Perps' | 'Spot'>('Perps')
  const [tier, setTier] = useQueryState(
    'tier',
    parseAsStringEnum(Object.values(Tier)).withDefault(Tier.TWO_MONTHS)
  )

  return (
    <div
      className="mx-auto flex w-full flex-col px-4 py-10 text-loss-focus lg:px-0"
      style={{ maxWidth: 1330 }}
    >
      <Head>
        <title>Platform Stats</title>
      </Head>

      <div className="mb-8 flex flex-col justify-between gap-6 lg:flex-row">
        <h1 className="text-2xl font-semibold">Platform Stats</h1>

        <div className="flex items-center justify-between gap-6">
          <TabSwitch
            activeTab={activeTab}
            tabs={[
              { value: 'Perps', label: 'Perps' },
              { value: 'Spot', label: 'Spot' },
            ]}
            role="perps"
            onChange={setActiveTab}
          />

          <Select defaultValue={tier} onValueChange={(val) => setTier(val as Tier)}>
            <SelectTrigger className="w-[150px]">
              <SelectValue placeholder="Sort By" />
            </SelectTrigger>
            <SelectContent>
              {Object.values(Tier).map((entry) => (
                <SelectItem key={entry} value={entry}>
                  {tierLabelMap[entry]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="flex flex-col gap-6">
        <GraphCard
          title="Trading Volume"
          subtitle="The daily vs cumulative trading volume on Vertex."
        >
          <Chart />
        </GraphCard>

        <GraphCard
          title="Number of Perp Trades"
          subtitle="The daily vs cumulative trading volume on Vertex."
        >
          <Chart />
        </GraphCard>

        <GraphCard title="Users" subtitle="The daily vs cumulative trading volume on Vertex.">
          <Chart />
        </GraphCard>

        <GraphCard
          title="Average Trade Size"
          subtitle="The daily vs cumulative trading volume on Vertex."
        >
          <Chart />
        </GraphCard>
      </div>
    </div>
  )
}

export default Referral
