'use client'

import Head from 'next/head'
import Link from 'next/link'
import { useState } from 'react'
import { Share } from 'react-feather'
import { parseAsStringEnum, useQueryState } from 'nuqs'

import { useCurrencyFormat } from '../../hooks'

import * as Select from '../../components/ui/Select'

import MyOrdersTable from './MyOrdersTable'
import FollowersTable from './FollowersTable'
import Dropdown from '../../components/Dropdown'
import MarketStatsTable from './MarketStatsTable'
import ActivityFeed from '../traders/ActivityFeed'
import TopOpenOrdersTable from './TopOpenOrdersTable'
import ConnectButton from '../../components/ConnectButton'
import { Image, TabButton, TabSwitch } from '../../components/ui'

import { useSettingsStore } from '../../stores'
import { formatAddress } from '../../utils/format'
import { MARKETS, MarketKeys } from '../../constants/markets'
// import {
//   Accordion,
//   AccordionContent,
//   AccordionItem,
//   AccordionTrigger,
// } from '../../components/ui/Accordion'

const Thread = () => (
  <div className="flex flex-col gap-3 px-4 py-3 text-loss-focus">
    <div className="flex justify-between gap-2">
      <div className="flex items-center gap-3">
        <div className="relative">
          <div className="absolute right-0 top-0 size-4 rounded-full bg-primary" />
          <Image className="size-6 shrink-0 rounded-[4px] border border-border-background" alt="" />
        </div>
        <div>
          <p>
            Ansem <span>{formatAddress('0xds87yfdgff43803hd32h0dhd')}</span>
          </p>
          <p className="text-text-muted">09:12PM • Jun 19 2024</p>
        </div>
      </div>

      <button className="p-1.5 hover:bg-[#222535]">
        <Share size={12} className="shrink-0 stroke-text-muted" />
      </button>
    </div>
    <p>
      Our friends at @reflexivityres have published a comprehensive report about Real World Assets
      on Solana.
    </p>
  </div>
)

const Wrapper = ({
  route,
  title,
  children,
}: {
  route: string
  title: string
  children?: React.ReactNode
}) => (
  <div className="flex flex-col gap-4">
    <div className="flex justify-between">
      <h2 className="text-base">{title}</h2>
      <Link
        href={route}
        className="rounded-[10px] px-3 py-1.5 text-xs font-semibold text-text-secondary hover:bg-[#222535]"
      >
        Show More
      </Link>
    </div>
    {children}
  </div>
)

const tabs = ['Open', 'Closed'] as const
type Tab = (typeof tabs)[number]

function Overview() {
  const [activeTab, setActiveTab] = useState<'Perps' | 'Spot'>('Perps')
  const [protocol, setProtocol] = useQueryState(
    'protocol',
    parseAsStringEnum(Object.values(MarketKeys)).withDefault(MarketKeys.GMX)
  )
  const [myTab, setMyTab] = useState<Tab>('Open')

  const { formatCurrency } = useCurrencyFormat()

  const wallet = useSettingsStore((s) => s.wallet)

  return (
    <div className="flex size-full">
      <Head>
        <title>Overview</title>
      </Head>

      <div className="flex h-full w-[70%] flex-col px-8 py-5">
        <div className="flex items-center justify-between">
          <div className="mb-9 flex w-fit items-center gap-6">
            <h1 className="text-2xl">Overview</h1>

            <Select.Select value={protocol} onValueChange={(val: MarketKeys) => setProtocol(val)}>
              <Select.SelectTrigger size="sm">
                <div className="flex items-center gap-2">
                  <Image
                    alt=""
                    src={MARKETS[protocol].image}
                    width={16}
                    height={16}
                    className="rounded-full"
                  />
                  <Select.SelectValue />
                </div>
              </Select.SelectTrigger>
              <Select.SelectContent>
                <Select.SelectGroup>
                  {Object.values(MarketKeys)?.map((entry, idx) => (
                    <div key={idx} className="flex items-center gap-2">
                      <Image
                        alt=""
                        src={MARKETS[entry].image}
                        width={16}
                        height={16}
                        className="rounded-full"
                      />
                      <Select.SelectItem value={entry}>{entry}</Select.SelectItem>
                    </div>
                  ))}
                </Select.SelectGroup>
              </Select.SelectContent>
            </Select.Select>
          </div>

          <TabSwitch
            activeTab={activeTab}
            tabs={[
              { value: 'Perps', label: 'Perps' },
              { value: 'Spot', label: 'Spot' },
            ]}
            role="perps"
            onChange={setActiveTab}
          />
        </div>
        <div className="grid grid-cols-2 gap-x-7 gap-y-9">
          <Wrapper title="Most Followed Traders" route="/traders">
            <FollowersTable protocols={[protocol]} />
          </Wrapper>
          <Wrapper title="Top Open Orders" route="/orders">
            <TopOpenOrdersTable protocols={[protocol]} />
          </Wrapper>
          <Wrapper title="Market Stats" route="/markets">
            <MarketStatsTable />
          </Wrapper>
          <Wrapper title="Social Feed" route="">
            <div className="rounded-xl border border-border-background">
              <Thread />
              <Thread />
              <Thread />
            </div>
          </Wrapper>
        </div>
      </div>

      <div className="flex h-full w-[30%] flex-col border-l border-border-background">
        <Dropdown name="Your Positions">
          {wallet ? (
            <div className="flex h-full flex-col">
              <div className="flex gap-2 border-b border-border-background p-3">
                {tabs.map((tab) => (
                  <TabButton key={tab} active={myTab === tab} onClick={() => setMyTab(tab)}>
                    {tab}
                  </TabButton>
                ))}
              </div>

              <MyOrdersTable address={wallet.address} protocol={protocol} />
            </div>
          ) : (
            <div className="flex h-full flex-col items-center justify-center">
              <p className="mb-6 text-center">CHECK YOUR CURRENT POSITIONS</p>
              <ConnectButton />
            </div>
          )}
        </Dropdown>

        <Dropdown name="Your Referral Stats">
          {wallet ? (
            <div className="flex h-full flex-col text-loss-focus">
              <div className="flex items-center justify-between border-b border-border-background px-4 py-3">
                <div className="flex gap-5">
                  <div>
                    <p className="mb-1 text-text-secondary">Referral Points</p>
                    <p className="font-semibold">
                      123.42 <span className="text-text-muted">/180</span>
                    </p>
                  </div>
                </div>

                <div className="grid h-fit place-content-center rounded-full bg-primary bg-opacity-5 px-[10px] py-1 text-primary">
                  Tier 1
                </div>
              </div>

              <div className="flex items-center justify-between px-3 py-2">
                <p className="text-text-secondary">Referral Code</p>

                <div className="flex items-center gap-2 rounded-xl border border-border py-1.5 pl-3 pr-1.5">
                  <p className="truncate">af345432r5sdr3425egfreg34wf25t1</p>
                  <button className="rounded-md bg-[#25293D] px-2 py-1 font-semibold text-primary">
                    Copy
                  </button>
                </div>
              </div>

              <div className="h-2 w-full bg-border-background" />

              <div className="flex justify-between border-b border-border-background p-3">
                <p className="text-text-secondary">Total Volume</p>
                <p>{formatCurrency(113214.65)}</p>
              </div>
              <div className="flex justify-between border-b border-border-background p-3">
                <p className="text-text-secondary">Volume Per Trade</p>
                <p>{formatCurrency(2600.23)}</p>
              </div>
              <div className="flex border-b border-border-background">
                <div className="flex flex-1 justify-between border-r border-border-background p-3">
                  <p className="text-text-secondary">Users</p>
                  <p>12</p>
                </div>
                <div className="flex flex-1 justify-between border-r border-border-background p-3">
                  <p className="text-text-secondary">Trades</p>
                  <p>34</p>
                </div>
                <div className="flex flex-1 justify-between p-3">
                  <p className="text-text-secondary">Sign Ups</p>
                  <p>11</p>
                </div>
              </div>
            </div>
          ) : (
            <div className="flex h-full flex-col items-center justify-center">
              <p className="mb-6 text-center">GET STARTED WITH YOUR FIRST REFERRAL AND EARN FEES</p>
              <ConnectButton />
            </div>
          )}
        </Dropdown>

        <Dropdown name="Global Activity Feed">
          <ActivityFeed />
        </Dropdown>
      </div>
      {/* 
      <Accordion
        className="h-full w-[30%] border-l border-border-background"
        type="multiple"
        defaultValue={['item-1', 'item-2', 'item-3']}
      >
        <AccordionItem value="item-2">
          <AccordionTrigger>Your Positions</AccordionTrigger>
          <AccordionContent>
            {address ? (
              <div className="flex h-full flex-col">
                <div className="flex gap-2 border-b border-border-background p-3">
                  {tabs.map((tab) => (
                    <TabButton key={tab} active={myTab === tab} onClick={() => setMyTab(tab)}>
                      {tab}
                    </TabButton>
                  ))}
                </div>

                <MyOrdersTable address={address} protocol={protocol} />
              </div>
            ) : (
              <div className="flex h-full flex-col items-center justify-center">
                <p className="mb-6 text-center">CHECK YOUR CURRENT POSITIONS</p>
                <ConnectButton />
              </div>
            )}
          </AccordionContent>
        </AccordionItem>

        <AccordionItem value="item-1">
          <AccordionTrigger>Your Referral Stats</AccordionTrigger>
          <AccordionContent>
            {address ? (
              <div className="flex h-full flex-col text-loss-focus">
                <div className="flex items-center justify-between border-b border-border-background px-4 py-3">
                  <div className="flex gap-5">
                    <div>
                      <p className="mb-1 text-text-secondary">Referral Points</p>
                      <p className="font-semibold">
                        123.42 <span className="text-text-muted">/180</span>
                      </p>
                    </div>
                  </div>

                  <div className="grid h-fit place-content-center rounded-full bg-primary bg-opacity-5 px-[10px] py-1 text-primary">
                    Tier 1
                  </div>
                </div>

                <div className="flex items-center justify-between px-3 py-2">
                  <p className="text-text-secondary">Referral Code</p>

                  <div className="flex items-center gap-2 rounded-xl border border-border py-1.5 pl-3 pr-1.5">
                    <p className="truncate">af345432r5sdr3425egfreg34wf25t1</p>
                    <button className="rounded-md bg-[#25293D] px-2 py-1 font-semibold text-primary">
                      Copy
                    </button>
                  </div>
                </div>

                <div className="h-2 w-full bg-border-background" />

                <div className="flex justify-between border-b border-border-background p-3">
                  <p className="text-text-secondary">Total Volume</p>
                  <p>{formatCurrency(113214.65)}</p>
                </div>
                <div className="flex justify-between border-b border-border-background p-3">
                  <p className="text-text-secondary">Volume Per Trade</p>
                  <p>{formatCurrency(2600.23)}</p>
                </div>
                <div className="flex border-b border-border-background">
                  <div className="flex flex-1 justify-between border-r border-border-background p-3">
                    <p className="text-text-secondary">Users</p>
                    <p>12</p>
                  </div>
                  <div className="flex flex-1 justify-between border-r border-border-background p-3">
                    <p className="text-text-secondary">Trades</p>
                    <p>34</p>
                  </div>
                  <div className="flex flex-1 justify-between p-3">
                    <p className="text-text-secondary">Sign Ups</p>
                    <p>11</p>
                  </div>
                </div>
              </div>
            ) : (
              <div className="flex h-full flex-col items-center justify-center">
                <p className="mb-6 text-center">
                  GET STARTED WITH YOUR FIRST REFERRAL AND EARN FEES
                </p>
                <ConnectButton />
              </div>
            )}
          </AccordionContent>
        </AccordionItem>

        <AccordionItem value="item-3">
          <AccordionTrigger>Global Activiy Feed</AccordionTrigger>
          <AccordionContent>
            <ActivityFeed />
          </AccordionContent>
        </AccordionItem>
      </Accordion> */}
    </div>
  )
}

export default Overview
