'use client'

import Head from 'next/head'
import { useState } from 'react'
import { Copy } from 'react-feather'
import { parseAsStringEnum, useQueryState } from 'nuqs'

import {
  Select,
  SelectItem,
  SelectValue,
  SelectTrigger,
  SelectContent,
} from '../../components/ui/Select'
import Chart from './Chart'
import { TabButton } from '../../components/ui'
import MyReferralsTable from './MyReferralsTable'
import GlobalReferralsTable from './GlobalReferralsTable'

import { Tier, tierLabelMap } from '../../types'
import { formatAmount } from '../../utils/format'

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

const StatsCard = ({ title, value }: { title: string; value: number }) => (
  <div className="flex-1 rounded-[10px] border border-border-background px-4 py-3">
    <p className="text-base">{title}</p>
    <p className="text-2xl font-semibold text-primary-light">{formatAmount(value)}</p>
  </div>
)

const tabs = ['Global Referral System', 'My Referrals'] as const
type Tab = (typeof tabs)[number]

function Referral() {
  const [activeTab, setActiveTab] = useState<Tab>('Global Referral System')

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
        <title>Traders</title>
      </Head>

      <div className="mb-12 flex flex-col justify-between gap-6 lg:flex-row">
        <div className="flex-1">
          <h1 className="mb-3 text-2xl font-semibold">Referral Center</h1>
          <p className="text-text-secondary">
            {`You will receive 10% of referred users taker fees, less any fee discount they receive. Referral rewards apply for a user's first $1B in volume and referral discounts apply for a user's first $25M in volume.`}
          </p>
        </div>

        <div className="flex flex-1 justify-end">
          <div className="w-full max-w-[500px]">
            <p className="mb-3 text-base">Share your referral link:</p>

            <div className="flex items-center justify-between rounded-xl border border-border-secondary bg-[#171925] px-4 py-[10px]">
              <p className="text-base">https://farnelx/?fo2f1of1r183</p>
              <Copy size={24} className="shrink-0 stroke-primary" />
            </div>
          </div>
        </div>
      </div>

      <div className="mb-4 flex justify-between">
        <h3 className="text-base font-semibold text-text-secondary">Total Stats</h3>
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

      <div className="mb-6 flex flex-wrap gap-6">
        <StatsCard title="Users Registered" value={14} />
        <StatsCard title="Total Orders" value={34} />
        <StatsCard title="Total Volume" value={323223.324} />
        <StatsCard title="Total earning/points" value={2.6} />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <GraphCard
          title="Users Registered"
          subtitle={`You will receive 10% of referred users' taker fees, less any fee discount.`}
        >
          <Chart />
        </GraphCard>
        <GraphCard
          title="Total Orders"
          subtitle={`You will receive 10% of referred users' taker fees, less any fee discount.`}
        >
          <Chart />
        </GraphCard>
        <GraphCard
          title="Total Volume"
          subtitle={`You will receive 10% of referred users' taker fees, less any fee discount.`}
        >
          <Chart />
        </GraphCard>
        <GraphCard
          title="Total Earnings/Points"
          subtitle={`You will receive 10% of referred users' taker fees, less any fee discount.`}
        >
          <Chart />
        </GraphCard>
      </div>

      <div className="my-10 h-px w-full flex-1 bg-border-background" />

      <div className="mb-5 flex gap-2">
        {tabs.map((tab) => (
          <TabButton key={tab} active={activeTab === tab} onClick={() => setActiveTab(tab)}>
            {tab}
          </TabButton>
        ))}
      </div>

      {activeTab === 'Global Referral System' ? <GlobalReferralsTable /> : <MyReferralsTable />}
    </div>
  )
}

export default Referral
