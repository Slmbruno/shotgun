"use client"

import { useState } from "react"
import Head from "next/head"
import Link from "next/link"
import { parseAsStringEnum, useQueryState } from "nuqs"

import useGlobalActivityFeedQuery from "./_hooks/useGlobalActivityFeedQuery"

import CopiersTable from "../../portfolio/_components/CopyTrading/CopiersTable"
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
import { ActivityFeed } from "~/app/traders/perps/_components"
import { FeatureEnabled } from "~/components/FeatureEnabled"
import PerpsSwitch from "~/components/PerpsSwitch"
import { Image } from "~/components/ui"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "~/components/ui/Select"

import { PERPS_PROTOCOLS } from "@shotgun/constants/protocols"
import { PerpsProtocolKeys } from "@shotgun/types/protocols"

import { envEnabledProtocols } from "~/constants/protocols"
import { useIsDesktop } from "~/context/ScreenWidthProvider"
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
    <div className="flex justify-between pr-2 pl-4">
      <h2 className="lg: text-base">{title}</h2>
      <Link
        href={route}
        className="text-foreground-tertiary rounded-[10px] px-2 py-1.5 text-xs hover:bg-[#222535]"
      >
        Show More
      </Link>
    </div>
    {children}
  </div>
)

function Overview() {
  const [selected] = useState("Overview")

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
                <Select
                  value={protocol ?? "All"}
                  onValueChange={(val: PerpsProtocolKeys | "All") =>
                    setProtocol(val === "All" ? null : val)
                  }
                >
                  <SelectTrigger size="sm" className="lg:w-28">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectGroup>
                      <SelectItem value="All">All</SelectItem>

                      {envEnabledProtocols.map((entry, idx) => (
                        <SelectItem value={entry} key={idx}>
                          <div className="flex items-center gap-2">
                            <Image
                              alt=""
                              src={PERPS_PROTOCOLS[entry].image}
                              width={16}
                              height={16}
                              className="rounded-full"
                            />
                            {PERPS_PROTOCOLS[entry].name}
                          </div>
                        </SelectItem>
                      ))}
                    </SelectGroup>
                  </SelectContent>
                </Select>
              )}
            </div>

            <PerpsSwitch />
          </div>

          <div className="grid grid-cols-1 gap-x-7 gap-y-9 xl:grid-cols-2">
            <div className="flex flex-col gap-3 lg:gap-4">
              <div className="flex justify-between pr-2 pl-4">
                <div className="flex gap-3">
                  <h2 className="lg: text-base">Most Followed Traders</h2>
                  <h2 className="lg: text-foreground-tertiary text-base">Favorites</h2>
                </div>
                <Link
                  href="/markets"
                  className="text-foreground-tertiary rounded-[10px] px-2 py-1.5 text-xs hover:bg-[#222535]"
                >
                  Show More
                </Link>
              </div>
              <FollowersTable />
            </div>

            {env.NEXT_PUBLIC_DEV_ENV === "true" && (
              <Wrapper title="Top Open Orders" route="/orders">
                <TopOpenOrdersTable protocol={protocol} />
              </Wrapper>
            )}

            <div className="flex flex-col gap-3 lg:gap-4">
              <div className="flex justify-between pr-2 pl-4">
                <div className="flex gap-3">
                  <h2 className="lg: text-base">Market Stats</h2>
                  <h2 className="lg: text-foreground-tertiary text-base">ETF</h2>
                  <h2 className="lg: text-foreground-tertiary text-base">Stable Coin Supply</h2>
                </div>
                <Link
                  href="/markets"
                  className="text-foreground-tertiary rounded-[10px] px-2 py-1.5 text-xs hover:bg-[#222535]"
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
                <div className="flex justify-between pr-2 pl-4">
                  <h2 className="lg: text-base">Copiers</h2>
                </div>
                <CopiersTable />
              </div>
            </FeatureEnabled>
          </div>
        </div>

        <InfoPanel protocol={protocol ?? PerpsProtocolKeys.GMX} />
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

              <Select
                value={protocol ?? "All"}
                onValueChange={(val: PerpsProtocolKeys | "All") =>
                  setProtocol(val === "All" ? null : val)
                }
              >
                <SelectTrigger size="sm" className="lg:w-28">
                  <div className="flex items-center gap-2">
                    {protocol && (
                      <Image
                        alt=""
                        src={PERPS_PROTOCOLS[protocol].image}
                        className="size-4 shrink-0 rounded-full"
                      />
                    )}
                    <SelectValue />
                  </div>
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    <SelectItem value="All">All Protocols</SelectItem>

                    {envEnabledProtocols.map((entry, idx) => (
                      <div key={idx} className="flex items-center gap-2">
                        <Image
                          alt=""
                          src={PERPS_PROTOCOLS[entry].image}
                          className="size-4 shrink-0 rounded-full"
                        />
                        <SelectItem value={entry}>{PERPS_PROTOCOLS[entry].name}</SelectItem>
                      </div>
                    ))}
                  </SelectGroup>
                </SelectContent>
              </Select>
            </div>

            <div className="grid grid-cols-1 gap-x-7 gap-y-6 xl:grid-cols-2">
              <Wrapper title="Most Followed Traders" route="/perps">
                <FollowersTable />
              </Wrapper>
              <Wrapper title="Top Open Orders" route="/orders">
                <TopOpenOrdersTable protocol={protocol} />
              </Wrapper>
              <Wrapper title="Market Stats" route="/markets">
                <MarketStatsTable protocol={protocol} />
              </Wrapper>

              <div className="flex flex-col gap-3 lg:gap-4">
                <div className="flex justify-between pr-2 pl-4">
                  <h2 className="lg: text-base">Social Feed</h2>
                  <AddCommentDialog />
                </div>

                <SocialFeed />
              </div>
            </div>
          </>
        ) : selected === "My Orders" ? (
          <MyOrdersTable protocol={protocol ?? PerpsProtocolKeys.GMX} />
        ) : selected === "Referrals" ? (
          <Referrals />
        ) : (
          <ActivityFeed query={activityFeedQuery} />
        )}
      </div>
    </div>
  )
}

export default Overview
