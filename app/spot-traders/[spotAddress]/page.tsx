"use client"

import React, { useState } from "react"
import Head from "next/head"
import Link from "next/link"
import { useParams } from "next/navigation"
import { ArrowLeft, Award, Book, ChartNoAxesColumn, Share2, Target } from "lucide-react"
import { parseAsStringEnum, useQueryState } from "nuqs"

import { useIsDesktop } from "../../../hooks"
import { useTraderActivityFeedQuery } from "~/app/traders/hooks"

import SpotStats from "../_components/SpotStats"
import TokenPerformanceTable from "../_components/TokenPerformanceTable"
import BottomMenu, { BottomMenuRoute } from "../../../components/BottomMenu"
import { Tooltip, TooltipContent, TooltipTrigger } from "../../../components/ui/Tooltip"
import OrdersHistoryTable from "~/app/traders/[traderAddress]/_components/OrdersHistoryTable"
import RankStats from "~/app/traders/[traderAddress]/_components/RankStats"
import { ActivityFeed } from "~/app/traders/components"
import FavoritesButton from "~/app/traders/components/FavoritesMenu/FavoritesButton"
import Avatar from "~/components/Identicon"
import { Button, UnderlineTab } from "~/components/ui"
import CopyButton from "~/components/ui/CopyButton"

import { useAccountStore } from "~/stores"
import { envEnabledProtocols } from "../../../constants/protocols"
import { copyClipboard, getEllapsedTime } from "../../../utils"
import { formatAddress } from "../../../utils/format"

const navItems: BottomMenuRoute[] = [
  { text: "Stats", Icon: ChartNoAxesColumn },
  { text: "Order History", Icon: Book },
  { text: "Rank", Icon: Award },
]

const tabs = ["Token Performance", "Trade Activity", "Trader Stats", "Related Wallets"] as const
type Tab = (typeof tabs)[number]

const SpotTraderPage = () => {
  const [selected, setSelected] = useState("Stats")
  const [activeTab, setActiveTab] = useState<Tab>("Token Performance")

  const [protocol] = useQueryState("protocol", parseAsStringEnum(envEnabledProtocols))

  const isDesktop = useIsDesktop()

  const lastSeen = useAccountStore((s) => s.lastSeenTraders)

  const { spotAddress } = useParams<{ spotAddress: string }>()

  const activityFeedQuery = useTraderActivityFeedQuery(spotAddress, 10, protocol)

  const renderContent = () => {
    if (activeTab === "Token Performance") {
      return <TokenPerformanceTable address={spotAddress} protocol={protocol} />
    }

    if (activeTab === "Trade Activity") {
      return (
        <ActivityFeed
          data={activityFeedQuery.data}
          isLoading={activityFeedQuery.isLoading}
          className="rounded-lg border border-border-secondary bg-white/[0.02]"
        />
      )
    }

    return (
      <div className="grid size-full place-content-center rounded-lg border border-border-secondary bg-white/[0.02] text-text-muted">
        Unavailable
      </div>
    )
  }

  if (isDesktop)
    return (
      <div className="flex size-full flex-col p-6">
        <Head>
          <title>{formatAddress(spotAddress)}</title>
        </Head>

        <div className="mb-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link
              href="/traders"
              className="flex cursor-pointer items-center gap-3 text-text-secondary hover:text-text"
            >
              <ArrowLeft className="size-6" />
            </Link>

            <div className="grid size-10 place-items-center overflow-hidden rounded-full border-[2px] border-border-secondary">
              <Avatar string={spotAddress} size={40} />
            </div>
            <p className="text-2xl">{formatAddress(spotAddress)}</p>

            <div className="flex items-center gap-2">
              {/* <div className="rounded-full bg-white/10 px-2 py-0.5">
                {spotAddressStatsQuery.isLoading ? (
                  <Skeleton className="flex h-5 w-12" />
                ) : (
                  getTraderTag(spotAddressStatsQuery.data?.avg_volume || 0, true)
                )}
              </div> */}

              <CopyButton text={spotAddress} size={20} />
              <FavoritesButton traderAddress={spotAddress} />

              <Tooltip>
                <TooltipTrigger asChild>
                  <button
                    className="group p-[10px]"
                    onClick={() => copyClipboard(window.location.href)}
                  >
                    <Share2 size={20} className="stroke-text-muted group-hover:stroke-text" />
                  </button>
                </TooltipTrigger>

                <TooltipContent>
                  <p>Share</p>
                </TooltipContent>
              </Tooltip>

              <div className="mr-1 h-4 w-px bg-border-secondary" />

              {/* <div className="relative flex items-center">
                {availableProtocols.map((entry, index) => (
                  <button
                    key={index}
                    className="size-6 cursor-pointer disabled:pointer-events-none"
                    disabled={availableProtocols.length === 1}
                    onClick={() => setProtocol((prev) => (prev !== entry ? entry : null))}
                  >
                    <Image
                      key={index}
                      alt="icon"
                      width={28}
                      height={28}
                      src={PROTOCOLS[entry].image}
                      className={cn(
                        "size-6 shrink-0 rounded-full border-2 border-border bg-background transition-all hover:scale-110",
                        protocol === entry ? "border-primary" : "border-border",
                        { "-ml-2": index > 0 }
                      )}
                    />
                  </button>
                ))}
              </div> */}
            </div>
          </div>

          <div className="flex items-center gap-4">
            {lastSeen[spotAddress] && (
              <p className="text-text-muted">Last seen {getEllapsedTime(lastSeen[spotAddress])}</p>
            )}

            <Button className="gap-2">
              <Target className="size-4 shrink-0 stroke-black" />
              <span className="text-white">COPY TRADER</span>
            </Button>
          </div>
        </div>

        <SpotStats traderAddress={spotAddress} protocol={protocol} />

        <UnderlineTab
          color="bg-primary"
          className="mb-6 w-fit"
          activeTab={activeTab}
          onChange={setActiveTab}
          tabs={tabs.map((tab) => ({ value: tab, label: tab }))}
        />

        <div className="min-h-0 flex-1">{renderContent()}</div>
      </div>
    )

  return (
    <div className="flex size-full flex-col">
      <Head>
        <title>{formatAddress(spotAddress)}</title>
      </Head>

      <div className="flex justify-between px-3 pb-1 pt-4">
        <div className="flex items-center">
          <div className="flex items-center">
            <Avatar
              size={24}
              string={spotAddress}
              className="grid size-10 place-items-center overflow-hidden rounded-full border-[2px] border-border-secondary"
            />

            <p className="ml-2">{formatAddress(spotAddress)}</p>
          </div>

          <div className="flex items-center gap-3">
            {/* <div className="grid size-6 place-content-center rounded-full">
              {spotAddressStatsQuery.isLoading ? (
                <Skeleton className="flex size-6" />
              ) : (
                getTraderTag(spotAddressStatsQuery.data?.avg_volume || 0)
              )}
            </div> */}
            <div className="h-3 w-px bg-white/5" />

            <CopyButton text={spotAddress} size={16} />
            <FavoritesButton size={16} traderAddress={spotAddress} />

            <button onClick={() => copyClipboard(window.location.href)}>
              <Share2 size={16} className="stroke-text-muted group-hover:stroke-text" />
            </button>
          </div>
        </div>

        <Button className="gap-2" size="sm">
          <Target className="size-4 shrink-0 stroke-black" />
          <span className="text-white">COPY TRADER</span>
        </Button>
      </div>

      {lastSeen[spotAddress] && (
        <p className="ml-4 text-text-muted">Last seen {getEllapsedTime(lastSeen[spotAddress])}</p>
      )}

      <div className="flex min-h-0 flex-1">
        {selected === "Stats" ? (
          <div className="custom-scrollbar flex h-full min-w-0 flex-1 flex-col overflow-x-hidden lg:px-8 lg:py-5">
            <SpotStats traderAddress={spotAddress} protocol={protocol} />

            <div className="flex flex-1 flex-col">
              <UnderlineTab
                color="bg-primary"
                activeTab={activeTab}
                onChange={setActiveTab}
                tabs={tabs.map((tab) => ({ value: tab, label: tab }))}
              />

              <div className="p-3">{renderContent()}</div>
            </div>
          </div>
        ) : selected === "Order History" ? (
          <div className="w-full p-3">
            <OrdersHistoryTable address={spotAddress} protocol={protocol} />
          </div>
        ) : (
          <RankStats protocol={protocol} traderAddress={spotAddress} />
        )}
      </div>

      <BottomMenu navItems={navItems} initialState={[selected, setSelected]} />
    </div>
  )
}

export default SpotTraderPage
