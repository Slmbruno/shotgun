'use client'

import Head from 'next/head'
import Link from 'next/link'
import { useState } from 'react'
import { parseAsStringEnum, useQueryState } from 'nuqs'

import { useIsDesktop } from '../../hooks'

import * as Select from '../../components/ui/Select'
import InfoPanel from './InfoPanel'
import SocialFeed from './SocialFeed'
import FollowersTable from './FollowersTable'
import MarketStatsTable from './MarketStatsTable'
import TopOpenOrdersTable from './TopOpenOrdersTable'
import { Image, TabSwitch } from '../../components/ui'
import AddCommentDialog from './SocialFeed/AddCommentDialog'

import { PROTOCOLS, ProtocolKeys, envEnabledProtocols } from '../../constants/protocols'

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
  const [protocol, setProtocol] = useQueryState('protocol', parseAsStringEnum(envEnabledProtocols))

  const isDesktop = useIsDesktop()

  return (
    <div className="flex size-full">
      <Head>
        <title>Overview</title>
      </Head>

      <div className="flex h-full min-w-0 flex-1 flex-col p-4 lg:px-8 lg:py-5">
        <div className="mb-9 flex items-center justify-between">
          <div className="flex w-fit items-center gap-6">
            <h1 className="text-2xl">Overview</h1>

            <Select.Select
              value={protocol ?? 'All'}
              onValueChange={(val: ProtocolKeys | 'All') => setProtocol(val === 'All' ? null : val)}
            >
              <Select.SelectTrigger size="sm" className="lg:w-28">
                <div className="flex items-center gap-2">
                  {protocol && (
                    <Image
                      alt=""
                      src={PROTOCOLS[protocol].image}
                      width={16}
                      height={16}
                      className="rounded-full"
                    />
                  )}
                  <Select.SelectValue />
                </div>
              </Select.SelectTrigger>
              <Select.SelectContent>
                <Select.SelectGroup>
                  <Select.SelectItem value="All">All</Select.SelectItem>

                  {envEnabledProtocols.map((entry, idx) => (
                    <div key={idx} className="flex items-center gap-2">
                      <Image
                        alt=""
                        src={PROTOCOLS[entry].image}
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
            <FollowersTable protocol={protocol} />
          </Wrapper>
          <Wrapper title="Top Open Orders" route="/orders">
            <TopOpenOrdersTable protocol={protocol} />
          </Wrapper>
          <Wrapper title="Market Stats" route="/markets">
            <MarketStatsTable protocol={protocol} />
          </Wrapper>

          <div className="flex flex-col gap-4">
            <div className="flex justify-between">
              <h2 className="text-base">Social Feed</h2>
              <AddCommentDialog />
            </div>

            <SocialFeed />
          </div>
        </div>
      </div>

      {isDesktop && <InfoPanel protocol={protocol} />}
    </div>
  )
}

export default Overview
