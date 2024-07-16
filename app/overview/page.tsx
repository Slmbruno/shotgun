'use client'

import Head from 'next/head'
import Link from 'next/link'
import { useState } from 'react'
import { Share } from 'react-feather'
import { parseAsStringEnum, useQueryState } from 'nuqs'

import { useIsDesktop } from '../../hooks'

import * as Select from '../../components/ui/Select'
import InfoPanel from './InfoPanel'
import FollowersTable from './FollowersTable'
import MarketStatsTable from './MarketStatsTable'
import TopOpenOrdersTable from './TopOpenOrdersTable'
import { Image, TabSwitch } from '../../components/ui'

import { formatAddress } from '../../utils/format'
import { MARKETS, MarketKeys } from '../../constants/markets'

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

function Overview() {
  const [activeTab, setActiveTab] = useState<'Perps' | 'Spot'>('Perps')
  const [protocol, setProtocol] = useQueryState(
    'protocol',
    parseAsStringEnum(Object.values(MarketKeys)).withDefault(MarketKeys.GMX)
  )

  const isDesktop = useIsDesktop()

  return (
    <div className="flex size-full">
      <Head>
        <title>Overview</title>
      </Head>

      <div className="flex h-full min-w-0 flex-1 flex-col p-4 lg:px-8 lg:py-5">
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
        <div className="grid grid-cols-1 gap-x-7 gap-y-9 xl:grid-cols-2">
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

      {isDesktop && <InfoPanel protocol={protocol} />}
    </div>
  )
}

export default Overview
