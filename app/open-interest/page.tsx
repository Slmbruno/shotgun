'use client'

import { useState } from 'react'
import Head from 'next/head'
import { Search, Settings, Share2 } from 'react-feather'

import {
  Select,
  SelectItem,
  SelectValue,
  SelectContent,
  SelectTrigger,
} from '../../components/ui/Select'
import { Button, Image, Input, TabButton } from '../../components/ui'
import Chart from '../referral/Chart'
import { Tier, tierLabelMap } from '../../types'
import { parseAsStringEnum, useQueryState } from 'nuqs'
import OpenInterestTable from './OpenInterestTable'

const StatsCard = ({ title }: { title: string }) => (
  <div className="flex-1 rounded-lg border border-border-background p-4">
    <h2 className="mb-4">{title}</h2>
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Image alt="" src="" className="size-4 rounded-full border" />
          <p className="text-text-secondary">Binance</p>
        </div>

        <p>1m</p>
      </div>
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Image alt="" src="" className="size-4 rounded-full border" />
          <p className="text-text-secondary">Binance</p>
        </div>

        <p>1m</p>
      </div>
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Image alt="" src="" className="size-4 rounded-full border" />
          <p className="text-text-secondary">Binance</p>
        </div>

        <p>1m</p>
      </div>
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Image alt="" src="" className="size-4 rounded-full border" />
          <p className="text-text-secondary">Binance</p>
        </div>

        <p>1m</p>
      </div>
    </div>
  </div>
)

const tabs = ['ALL', 'DEXES', 'CEXES'] as const
type Tab = (typeof tabs)[number]

function OpenInterest() {
  const [selectedTab, setSelectedTab] = useState<Tab>('ALL')

  const [tier, setTier] = useQueryState(
    'tier',
    parseAsStringEnum(Object.values(Tier)).withDefault(Tier.TWO_MONTHS)
  )

  return (
    <div className="mx-auto flex w-full flex-col py-10" style={{ maxWidth: 1330 }}>
      <Head>
        <title>Traders</title>
      </Head>

      <h1 className="mb-8 text-2xl font-semibold">Open Interest</h1>

      <div className="mb-6 flex items-center justify-between">
        <div className="flex items-center gap-3">
          {tabs.map((tab, index) => (
            <TabButton key={index} active={selectedTab === tab} onClick={() => setSelectedTab(tab)}>
              {tab}
            </TabButton>
          ))}
        </div>
        <div className="flex items-center gap-4">
          <Select
            defaultValue={'Current Time'}
            // onValueChange={(val) => setSortingMode(val as ProposalSorting)}
          >
            <SelectTrigger className="w-[130px]">
              <SelectValue placeholder="Sort By" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={'3'}>Top Voted</SelectItem>
            </SelectContent>
          </Select>

          <Input prefix={<Search size={16} />} placeholder="Search for a token" />

          <Button variant="clear" className="grid place-content-center !p-[10px]">
            <Settings size={16} />
          </Button>

          <Button variant="clear" className="grid place-content-center !p-[10px]">
            <Share2 size={16} />
          </Button>
        </div>
      </div>

      <OpenInterestTable />

      <h1 className="mb-8 mt-10 text-2xl font-semibold">Open Interest Stats</h1>

      <div className="mb-6 flex items-center justify-between">
        <div className="flex items-center gap-3">
          {tabs.map((tab, index) => (
            <TabButton key={index} active={selectedTab === tab} onClick={() => setSelectedTab(tab)}>
              {tab}
            </TabButton>
          ))}
        </div>

        <Input prefix={<Search size={16} />} placeholder="Search for a token" />
      </div>

      <div className="flex gap-6">
        <StatsCard title="Highest OI" />
        <StatsCard title="Lowest OI" />
        <StatsCard title="Highest OI 24h change" />
        <StatsCard title="Lowest OI 24h change" />
      </div>

      <div className="mt-8 rounded-2xl border border-border-background p-4">
        <div className="flex items-center justify-between">
          <h2 className="mb-6 text-base">Exchange Futures Open Interest (USD)</h2>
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

        <Chart />
      </div>
    </div>
  )
}

export default OpenInterest
