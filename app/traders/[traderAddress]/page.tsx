"use client"

import React, { useState } from "react"
import Head from "next/head"
import Image from "next/image"
import Link from "next/link"
import { useParams } from "next/navigation"
import { ArrowLeft, Award, Book, ChartNoAxesColumn, Edit, OctagonX, Share2 } from "lucide-react"
import { parseAsStringEnum, useQueryState } from "nuqs"

import { useIsDesktop } from "../../../hooks"
import { useTierStatsQuery, useTraderActivityFeedQuery } from "../hooks"
import useGetFavorites from "../hooks/favorites/useGetFavorites"

import BottomMenu, { BottomMenuRoute } from "../../../components/BottomMenu"
import { Tooltip, TooltipContent, TooltipTrigger } from "../../../components/ui/Tooltip"
import ActivityFeed from "../components/ActivityFeed"
import FavoritesButton from "../components/FavoritesMenu/FavoritesButton"
import MainTab from "../components/MainTab"
import CopyTraderButton from "./_components/CopyTraderButton"
import OpenOrdersTable from "./_components/OpenOrdersTable"
import OrdersHistoryTable from "./_components/OrdersHistoryTable"
import RankStats from "./_components/RankStats"
import TraderStats from "./_components/TraderStats"
import Identicon from "~/components/Identicon"
import { Skeleton, UnderlineTab } from "~/components/ui"
import CopyButton from "~/components/ui/CopyButton"

import { useAccountStore } from "~/stores"
import { envEnabledProtocols, PROTOCOLS } from "../../../constants/protocols"
import { Tier } from "../../../types"
import { cn, copyClipboard, getEllapsedTime } from "../../../utils"
import { formatAddress } from "../../../utils/format"
import { getTraderTag } from "./utils"

const navItems: BottomMenuRoute[] = [
  { text: "Stats", Icon: ChartNoAxesColumn },
  { text: "Order History", Icon: Book },
  { text: "Rank", Icon: Award },
]

const tabs = [
  "Open Orders",
  "Order History",
  "Trader Stats",
  "Activity Feed",
  "Transactions",
  "Related Wallets",
] as const
type Tab = (typeof tabs)[number]

const TraderPage = () => {
  const [selected, setSelected] = useState("Stats")
  const [activeTab, setActiveTab] = useState<Tab>("Open Orders")

  const [protocol, setProtocol] = useQueryState("protocol", parseAsStringEnum(envEnabledProtocols))

  const isDesktop = useIsDesktop()

  const lastSeen = useAccountStore((s) => s.lastSeenTraders)

  const { traderAddress } = useParams<{ traderAddress: string }>()

  const favoritesQuery = useGetFavorites()
  const activityFeedQuery = useTraderActivityFeedQuery(traderAddress, 10, protocol)
  const aggregatedTierStatsQuery = useTierStatsQuery(traderAddress, null, Tier.ALL_TIME)

  const availableProtocols = envEnabledProtocols.filter((entry) =>
    aggregatedTierStatsQuery.data?.protocols.includes(entry)
  )

  const renderContent = () => {
    if (activeTab === "Open Orders") {
      return <OpenOrdersTable address={traderAddress} protocol={protocol} />
    }

    if (activeTab === "Order History") {
      return <OrdersHistoryTable address={traderAddress} protocol={protocol} />
    }

    if (activeTab === "Activity Feed") {
      return (
        <ActivityFeed
          data={activityFeedQuery.data}
          isLoading={activityFeedQuery.isLoading}
          className="rounded-lg bg-white/[0.02]"
        />
      )
    }

    return (
      <div className="grid size-full place-content-center rounded-lg bg-white/[0.02] text-text-muted">
        Unavailable
      </div>
    )
  }

  if (isDesktop)
    return (
      <div className="flex size-full gap-6 p-6">
        <Head>
          <title>{formatAddress(traderAddress)}</title>
        </Head>

        <div className="flex size-full flex-col">
          <div className="mb-4 flex items-center justify-between gap-20">
            <div className="flex items-center gap-3 truncate">
              <Link
                href="/traders"
                className="flex cursor-pointer items-center gap-3 text-text-secondary hover:text-text"
              >
                <ArrowLeft className="size-6" />
              </Link>

              <Identicon string={traderAddress} />

              {favoritesQuery.isLoading ? (
                <Skeleton className="h-8 w-40" />
              ) : favoritesQuery.data?.some((t) => t.user_wallet_address === traderAddress) ? (
                <div className="flex items-end truncate">
                  <p className="mr-1 truncate text-2xl">
                    {
                      favoritesQuery.data?.find((t) => t.user_wallet_address === traderAddress)
                        ?.user_name
                    }
                  </p>
                  <p className="text-text-secondary">({formatAddress(traderAddress)})</p>
                </div>
              ) : (
                <p className="text-2xl">{formatAddress(traderAddress)}</p>
              )}

              <div className="rounded-full bg-white/10 px-2 py-0.5">
                {aggregatedTierStatsQuery.isLoading ? (
                  <Skeleton className="flex h-5 w-12" />
                ) : (
                  getTraderTag(aggregatedTierStatsQuery.data?.avg_volume || 0, true)
                )}
              </div>
              <div className="mr-1 h-4 w-px bg-border-secondary" />

              <CopyButton text={traderAddress} size={20} />

              <FavoritesButton traderAddress={traderAddress} />

              <Tooltip>
                <TooltipTrigger asChild>
                  <button onClick={() => copyClipboard(window.location.href)}>
                    <Share2 size={20} className="stroke-white/30 group-hover:stroke-text" />
                  </button>
                </TooltipTrigger>

                <TooltipContent>
                  <p>Share</p>
                </TooltipContent>
              </Tooltip>

              <Tooltip>
                <TooltipTrigger asChild>
                  <button>
                    <OctagonX size={20} className="stroke-white/30 group-hover:stroke-text" />
                  </button>
                </TooltipTrigger>

                <TooltipContent>
                  <p>Blacklist</p>
                </TooltipContent>
              </Tooltip>

              <Tooltip>
                <TooltipTrigger asChild>
                  <button>
                    <Edit size={20} className="stroke-white/30 group-hover:stroke-text" />
                  </button>
                </TooltipTrigger>

                <TooltipContent>
                  <p>Edit</p>
                </TooltipContent>
              </Tooltip>

              <div className="mr-1 h-4 w-px bg-border-secondary" />

              <div className="relative flex items-center">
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
              </div>
            </div>

            <div className="flex items-center gap-4">
              {lastSeen[traderAddress] && (
                <p className="text-nowrap text-text-muted">
                  Last seen {getEllapsedTime(lastSeen[traderAddress])}
                </p>
              )}

              <CopyTraderButton />
            </div>
          </div>

          <TraderStats traderAddress={traderAddress} protocol={protocol} />

          <MainTab
            className="mb-3 ml-4 w-fit"
            activeTab={activeTab}
            onChange={setActiveTab}
            tabs={tabs.map((tab) => ({ value: tab, label: tab }))}
          />

          <div className="flex min-h-0 flex-1 gap-6">{renderContent()}</div>
        </div>
      </div>
    )

  return (
    <div className="flex size-full flex-col">
      <Head>
        <title>{formatAddress(traderAddress)}</title>
      </Head>

      <div className="flex justify-between px-3 pb-1 pt-4">
        <div className="flex items-center">
          <div className="flex items-center">
            <Identicon
              size={24}
              string={traderAddress}
              className="grid size-10 place-items-center overflow-hidden rounded-full border-[2px] border-border-secondary"
            />

            <p className="ml-2">{formatAddress(traderAddress)}</p>
          </div>

          <div className="flex items-center gap-3">
            <div className="grid size-6 place-content-center rounded-full">
              {aggregatedTierStatsQuery.isLoading ? (
                <Skeleton className="flex size-6" />
              ) : (
                getTraderTag(aggregatedTierStatsQuery.data?.avg_volume || 0)
              )}
            </div>
            <div className="h-3 w-px bg-white/5" />

            <CopyButton text={traderAddress} size={16} />

            <FavoritesButton size={16} traderAddress={traderAddress} />

            <button onClick={() => copyClipboard(window.location.href)} className="p-1">
              <Share2 size={16} className="stroke-text-muted group-hover:stroke-text" />
            </button>
          </div>
        </div>

        {lastSeen[traderAddress] && (
          <p className="text-text-muted">Last seen {getEllapsedTime(lastSeen[traderAddress])}</p>
        )}
      </div>

      <div className="flex min-h-0 flex-1">
        {selected === "Stats" ? (
          <div className="custom-scrollbar flex h-full min-w-0 flex-1 flex-col overflow-x-hidden lg:px-8 lg:py-5">
            <TraderStats traderAddress={traderAddress} protocol={protocol} />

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
            <OrdersHistoryTable address={traderAddress} protocol={protocol} />
          </div>
        ) : (
          <RankStats protocol={protocol} traderAddress={traderAddress} />
        )}
      </div>

      <BottomMenu navItems={navItems} initialState={[selected, setSelected]} />
    </div>
  )
}

export default TraderPage
