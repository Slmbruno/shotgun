'use client'

import Head from 'next/head'
import Link from 'next/link'
import { useState } from 'react'
import { Book, Radio, User } from 'lucide-react'
import { parseAsStringEnum, useQueryState } from 'nuqs'

import { useIsDesktop } from '../../hooks'

import InfoPanel from './InfoPanel'
import SocialFeed from './SocialFeed'
import { Image } from '../../components/ui'
import MyOrdersTable from './MyOrdersTable'
import FollowersTable from './FollowersTable'
import MarketStatsTable from './MarketStatsTable'
import * as Select from '../../components/ui/Select'
import TopOpenOrdersTable from './TopOpenOrdersTable'
import PerpsSwitch from '../../components/PerpsSwitch'
import AddCommentDialog from './SocialFeed/AddCommentDialog'
import BottomMenu, { BottomMenuRoute } from '../../components/BottomMenu'

import { PROTOCOLS, ProtocolKeys, envEnabledProtocols } from '../../constants/protocols'
import Referrals from './Referrals'
import ActivityFeed from '../traders/ActivityFeed'
import useGlobalActivityFeedQuery from './hooks/useGlobalActivityFeedQuery'

const Wrapper = ({
  route,
  title,
  children,
}: {
  route: string
  title: string
  children?: React.ReactNode
}) => (
  <div className="flex flex-col gap-3 lg:gap-4">
    <div className="flex justify-between pl-4 pr-2">
      <h2 className="lg: text-base">{title}</h2>
      <Link
        href={route}
        className="rounded-[10px] px-2 py-1.5 text-xs text-text-secondary hover:bg-[#222535]"
      >
        Show More
      </Link>
    </div>
    {children}
  </div>
)

const navItems: BottomMenuRoute[] = [
  { text: 'Overview', Icon: User },
  { text: 'My Orders', Icon: Book },
  { text: 'Referrals', Icon: Radio },
  { text: 'Feed', Icon: Radio },
]

function Overview() {
  const [selected, setSelected] = useState('Overview')
  const [protocol, setProtocol] = useQueryState('protocol', parseAsStringEnum(envEnabledProtocols))

  const isDesktop = useIsDesktop()

  const activityFeedQuery = useGlobalActivityFeedQuery(20, protocol)

  if (isDesktop) {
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
                onValueChange={(val: ProtocolKeys | 'All') =>
                  setProtocol(val === 'All' ? null : val)
                }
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

            <PerpsSwitch />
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

        <InfoPanel protocol={protocol} />
      </div>
    )
  }

  return (
    <div className="flex size-full flex-col">
      <Head>
        <title>Overview</title>
      </Head>

      <div className="custom-scrollbar flex min-h-0 flex-1 flex-col overflow-auto">
        {selected === 'Overview' ? (
          <>
            <div className="mb-4 flex items-center justify-between px-4 py-3">
              <PerpsSwitch />

              <Select.Select
                value={protocol ?? 'All'}
                onValueChange={(val: ProtocolKeys | 'All') =>
                  setProtocol(val === 'All' ? null : val)
                }
              >
                <Select.SelectTrigger size="sm" className="lg:w-28">
                  <div className="flex items-center gap-2">
                    {protocol && (
                      <Image
                        alt=""
                        src={PROTOCOLS[protocol].image}
                        className="size-4 shrink-0 rounded-full"
                      />
                    )}
                    <Select.SelectValue />
                  </div>
                </Select.SelectTrigger>
                <Select.SelectContent>
                  <Select.SelectGroup>
                    <Select.SelectItem value="All">All Protocols</Select.SelectItem>

                    {envEnabledProtocols.map((entry, idx) => (
                      <div key={idx} className="flex items-center gap-2">
                        <Image
                          alt=""
                          src={PROTOCOLS[entry].image}
                          className="size-4 shrink-0 rounded-full"
                        />
                        <Select.SelectItem value={entry}>{entry}</Select.SelectItem>
                      </div>
                    ))}
                  </Select.SelectGroup>
                </Select.SelectContent>
              </Select.Select>
            </div>

            <div className="grid grid-cols-1 gap-x-7 gap-y-6 xl:grid-cols-2">
              <Wrapper title="Most Followed Traders" route="/traders">
                <FollowersTable protocol={protocol} />
              </Wrapper>
              <Wrapper title="Top Open Orders" route="/orders">
                <TopOpenOrdersTable protocol={protocol} />
              </Wrapper>
              <Wrapper title="Market Stats" route="/markets">
                <MarketStatsTable protocol={protocol} />
              </Wrapper>

              <div className="flex flex-col gap-3 lg:gap-4">
                <div className="flex justify-between pl-4 pr-2">
                  <h2 className="lg: text-base">Social Feed</h2>
                  <AddCommentDialog />
                </div>

                <SocialFeed />
              </div>
            </div>
          </>
        ) : selected === 'My Orders' ? (
          <MyOrdersTable protocol={protocol} />
        ) : selected === 'Referrals' ? (
          <Referrals />
        ) : (
          <ActivityFeed data={activityFeedQuery.data} isLoading={activityFeedQuery.isLoading} />
        )}
      </div>

      <BottomMenu navItems={navItems} initialState={[selected, setSelected]} />
    </div>
  )
}

export default Overview
