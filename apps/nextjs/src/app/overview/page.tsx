"use client"

import { useState } from "react"
import Head from "next/head"
import Link from "next/link"
import { Book, Radio, User } from "lucide-react"
import { parseAsStringEnum, useQueryState } from "nuqs"

import { useIsDesktop } from "../../hooks"
import useGlobalActivityFeedQuery from "./_hooks/useGlobalActivityFeedQuery"

import BottomMenu, { BottomMenuRoute } from "../../components/BottomMenu"
import PerpsSwitch from "../../components/PerpsSwitch"
import { Image } from "../../components/ui"
import * as Select from "../../components/ui/Select"
import { ActivityFeed } from "../(traders)/perps/_components"
import CopiersTable from "../(traders)/perps/_components/CopiersTable"
import {
  FollowersTable,
  MarketStatsTable,
  MyOrdersTable,
  SocialFeed,
  TopOpenOrdersTable,
} from "./_components"
import InfoPanel from "./_components/InfoPanel"
import Referrals from "./_components/Referrals"
import AddCommentDialog from "./_components/SocialFeed/AddCommentDialog"
import { FeatureEnabled } from "~/components/FeatureEnabled"

import { PROTOCOLS } from "@shotgun/constants/protocols"
import { ProtocolKeys } from "@shotgun/types/protocols"

import { envEnabledProtocols } from "~/constants/protocols"
import { env } from "~/env"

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
  { text: "Overview", Icon: User },
  { text: "My Orders", Icon: Book },
  { text: "Referrals", Icon: Radio },
  { text: "Feed", Icon: Radio },
]

function Overview() {
  const [selected, setSelected] = useState("Overview")
  const [protocol, setProtocol] = useQueryState("protocol", parseAsStringEnum(envEnabledProtocols))

  const isDesktop = useIsDesktop()

  const activityFeedQuery = useGlobalActivityFeedQuery(20, protocol)

  if (isDesktop) {
    return (
      <div className="flex size-full gap-6 p-6">
        <Head>
          <title>Overview</title>
        </Head>

        <div className="flex h-full min-w-0 flex-1 flex-col">
          <div className="mb-9 flex items-center justify-between">
            <div className="flex w-fit items-center gap-6">
              <h1 className="text-2xl">Overview</h1>

              {env.NEXT_PUBLIC_DEV_ENV === "true" && (
                <Select.Select
                  value={protocol ?? "All"}
                  onValueChange={(val: ProtocolKeys | "All") =>
                    setProtocol(val === "All" ? null : val)
                  }
                >
                  <Select.SelectTrigger size="sm" className="lg:w-28">
                    <Select.SelectValue />
                  </Select.SelectTrigger>
                  <Select.SelectContent>
                    <Select.SelectGroup>
                      <Select.SelectItem value="All">All</Select.SelectItem>

                      {envEnabledProtocols.map((entry, idx) => (
                        <Select.SelectItem value={entry} key={idx}>
                          <div className="flex items-center gap-2">
                            <Image
                              alt=""
                              src={PROTOCOLS[entry].image}
                              width={16}
                              height={16}
                              className="rounded-full"
                            />
                            {PROTOCOLS[entry].name}
                          </div>
                        </Select.SelectItem>
                      ))}
                    </Select.SelectGroup>
                  </Select.SelectContent>
                </Select.Select>
              )}
            </div>

            <PerpsSwitch />
          </div>

          <div className="grid grid-cols-1 gap-x-7 gap-y-9 xl:grid-cols-2">
            <div className="flex flex-col gap-3 lg:gap-4">
              <div className="flex justify-between pl-4 pr-2">
                <div className="flex gap-3">
                  <h2 className="lg: text-base">Most Followed Traders</h2>
                  <h2 className="lg: text-base text-text-secondary">Favorites</h2>
                </div>
                <Link
                  href="/markets"
                  className="rounded-[10px] px-2 py-1.5 text-xs text-text-secondary hover:bg-[#222535]"
                >
                  Show More
                </Link>
              </div>
              <FollowersTable protocol={protocol} />
            </div>

            {env.NEXT_PUBLIC_DEV_ENV === "true" && (
              <Wrapper title="Top Open Orders" route="/orders">
                <TopOpenOrdersTable protocol={protocol} />
              </Wrapper>
            )}

            <div className="flex flex-col gap-3 lg:gap-4">
              <div className="flex justify-between pl-4 pr-2">
                <div className="flex gap-3">
                  <h2 className="lg: text-base">Market Stats</h2>
                  <h2 className="lg: text-base text-text-secondary">ETF</h2>
                  <h2 className="lg: text-base text-text-secondary">Stable Coin Supply</h2>
                </div>
                <Link
                  href="/markets"
                  className="rounded-[10px] px-2 py-1.5 text-xs text-text-secondary hover:bg-[#222535]"
                >
                  Show More
                </Link>
              </div>
              <MarketStatsTable protocol={protocol} />
            </div>
            {env.NEXT_PUBLIC_DEV_ENV === "true" && (
              <div className="flex flex-col gap-4">
                <div className="flex justify-between">
                  <h2 className="text-base">Social Feed</h2>
                  <AddCommentDialog />
                </div>

                <SocialFeed />
              </div>
            )}

            <FeatureEnabled featureFlag="QA_TESTING">
              <div className="col-span-2 flex flex-col gap-3 lg:gap-4">
                <div className="flex justify-between pl-4 pr-2">
                  <h2 className="lg: text-base">Copiers</h2>
                </div>
                <CopiersTable />
              </div>
            </FeatureEnabled>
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
        {selected === "Overview" ? (
          <>
            <div className="mb-4 flex items-center justify-between px-4 py-3">
              <PerpsSwitch />

              <Select.Select
                value={protocol ?? "All"}
                onValueChange={(val: ProtocolKeys | "All") =>
                  setProtocol(val === "All" ? null : val)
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
                        <Select.SelectItem value={entry}>{PROTOCOLS[entry].name}</Select.SelectItem>
                      </div>
                    ))}
                  </Select.SelectGroup>
                </Select.SelectContent>
              </Select.Select>
            </div>

            <div className="grid grid-cols-1 gap-x-7 gap-y-6 xl:grid-cols-2">
              <Wrapper title="Most Followed Traders" route="/perps">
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
        ) : selected === "My Orders" ? (
          <MyOrdersTable protocol={protocol} />
        ) : selected === "Referrals" ? (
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
