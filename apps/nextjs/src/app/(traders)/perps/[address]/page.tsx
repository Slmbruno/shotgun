"use client"

import React, { useEffect, useMemo, useState } from "react"
import Head from "next/head"
import Image from "next/image"
import Link from "next/link"
import { useParams } from "next/navigation"
import { TooltipContent, TooltipTrigger } from "@radix-ui/react-tooltip"
import { ArrowLeft, Award, Book, ChartNoAxesColumn, Edit, OctagonX, Share2 } from "lucide-react"
import { parseAsStringEnum, useQueryStates } from "nuqs"

import { useTraderActivityFeedQuery } from "../_hooks"
import { useGetFavorites } from "../../favorites/_hooks"
import { useTierStatsQuery, useTraderTradesQuery } from "@shotgun/hooks/perps"
import { useIsDesktop } from "~/hooks"

import ActivityFeed from "../_components/ActivityFeed"
import MainTab from "../_components/MainTab"
import CopyTradeSheet from "./_components/CopyTradeSheet"
import OpenOrdersTable from "./_components/OpenOrdersTable"
import OrdersHistoryTable from "./_components/OrdersHistoryTable"
import RankStats from "./_components/RankStats"
import TraderStats from "./_components/TraderOverview"
import FavoritesButton from "~/app/(traders)/favorites/_components/FavoritesButton"
import BottomMenu, { BottomMenuRoute } from "~/components/BottomMenu"
import { FeatureEnabled } from "~/components/FeatureEnabled"
import Identicon from "~/components/Identicon"
import Loader from "~/components/Loader"
import { Skeleton, UnderlineTab } from "~/components/ui"
import CopyButton from "~/components/ui/CopyButton"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "~/components/ui/Select"
import { Tooltip } from "~/components/ui/Tooltip"

import { PROTOCOLS } from "@shotgun/constants/protocols"
import { Tier, tierLabelMap, TradeStatus } from "@shotgun/types"
import { cn, getEllapsedTime } from "@shotgun/utils"
import { formatAddress } from "@shotgun/utils/format"

import { envEnabledProtocols } from "~/constants/protocols"
import { env } from "~/env"
import { useAccountStore } from "~/stores"
import { copyClipboard } from "~/utils"
import { getTraderTag } from "./utils"

const navItems: BottomMenuRoute[] = [
  { text: "Stats", Icon: ChartNoAxesColumn },
  { text: "Order History", Icon: Book },
  { text: "Rank", Icon: Award },
]

const tabs = ["Open Orders", "Order History"]

if (env.NEXT_PUBLIC_DEV_ENV === "true") {
  tabs.push("Trader Stats", "Activity Feed", "Transactions", "Related Wallets")
}

type Tab = (typeof tabs)[number]

const TraderPage = () => {
  const [selected, setSelected] = useState("Stats")
  const [activeTab, setActiveTab] = useState<Tab | null>(null)

  const [{ protocol, tier }, setParams] = useQueryStates({
    protocol: parseAsStringEnum(envEnabledProtocols),
    tier: parseAsStringEnum(Object.values(Tier)).withDefault(Tier.ALL_TIME),
  })

  const isDesktop = useIsDesktop()

  const lastSeen = useAccountStore((s) => s.lastSeenTraders)

  const { address } = useParams<{ address: string }>()

  const favoritesQuery = useGetFavorites()
  const activityFeedQuery = useTraderActivityFeedQuery(address, 10, protocol)
  const aggregatedTierStatsQuery = useTierStatsQuery(address, null, Tier.ALL_TIME)

  const availableProtocols = envEnabledProtocols.filter((entry) =>
    aggregatedTierStatsQuery.data?.protocols.includes(entry)
  )

  const favoriteUser = useMemo(
    () => favoritesQuery.data?.find((t) => t.user_wallet_address === address),
    [favoritesQuery.data, address]
  )

  const { data: tableData, isLoading } = useTraderTradesQuery(address, protocol)

  useEffect(() => {
    if (!isLoading && tableData) {
      setActiveTab(
        tableData.filter((e) => e.status === TradeStatus.OPEN).length > 0
          ? "Open Orders"
          : "Order History"
      )
    }
  }, [isLoading, tableData])

  const renderContent = () => {
    if (!activeTab) {
      return <Loader className="grid size-full place-content-center" />
    }

    if (activeTab === "Open Orders") {
      return <OpenOrdersTable address={address} protocol={protocol} />
    }

    if (activeTab === "Order History") {
      return <OrdersHistoryTable address={address} protocol={protocol} />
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
          <title>{formatAddress(address)}</title>
        </Head>

        <div className="flex size-full flex-col">
          <div className="mb-4 flex items-center justify-between gap-20">
            <div className="flex items-center gap-3 truncate">
              <Link
                href="/perps"
                className="flex cursor-pointer items-center gap-3 text-[#777E8C] hover:text-white"
              >
                <ArrowLeft className="size-5" />
              </Link>

              <Identicon string={address} size={24} />

              {favoritesQuery.isLoading ? (
                <Skeleton className="h-8 w-40" />
              ) : favoriteUser ? (
                <div className="flex items-center gap-2 truncate">
                  <p className="truncate text-base">{favoriteUser.user_name}</p>
                  <p className="text-xs text-[#777E8C]">({formatAddress(address)})</p>
                </div>
              ) : (
                <p className="text-base">{formatAddress(address)}</p>
              )}

              {aggregatedTierStatsQuery.isLoading ? (
                <Skeleton className="flex size-4 rounded-full" />
              ) : (
                getTraderTag(aggregatedTierStatsQuery.data?.avg_volume ?? 0)
              )}

              <div className="mr-1 h-4 w-px bg-border-secondary" />

              <CopyButton text={address} size={16} />

              <FavoritesButton size={16} traderAddress={address} name={favoriteUser?.user_name} />

              <Tooltip>
                <TooltipTrigger asChild>
                  <button onClick={() => copyClipboard(window.location.href)}>
                    <Share2 size={16} className="stroke-white/30 group-hover:stroke-text" />
                  </button>
                </TooltipTrigger>

                <TooltipContent>
                  <p>Share</p>
                </TooltipContent>
              </Tooltip>

              <FeatureEnabled featureFlag="DEV_ENV">
                <Tooltip>
                  <TooltipTrigger asChild>
                    <button>
                      <OctagonX size={16} className="stroke-white/30 group-hover:stroke-text" />
                    </button>
                  </TooltipTrigger>

                  <TooltipContent>
                    <p>Blacklist</p>
                  </TooltipContent>
                </Tooltip>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <button>
                      <Edit size={16} className="stroke-white/30 group-hover:stroke-text" />
                    </button>
                  </TooltipTrigger>

                  <TooltipContent>
                    <p>Edit</p>
                  </TooltipContent>
                </Tooltip>
              </FeatureEnabled>

              <div className="relative flex items-center">
                {availableProtocols.map((entry, index) => (
                  <button
                    key={index}
                    className="size-6 cursor-pointer disabled:pointer-events-none"
                    disabled={availableProtocols.length === 1}
                    onClick={() => setParams({ protocol: protocol ? entry : null })}
                  >
                    <Image
                      key={index}
                      alt="icon"
                      width={28}
                      height={28}
                      src={PROTOCOLS[entry].image}
                      className={cn(
                        "size-6 shrink-0 rounded-full bg-black transition-all hover:scale-110",
                        protocol === entry ? "border-primary" : "border-border",
                        { "-ml-2": index > 0 }
                      )}
                    />
                  </button>
                ))}
              </div>

              <Select defaultValue={tier} onValueChange={(val) => setParams({ tier: val as Tier })}>
                <SelectTrigger size="sm" className="lg:w-24">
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

            <div className="flex items-center gap-4">
              {lastSeen[address] && (
                <FeatureEnabled featureFlag="DEV_ENV">
                  <p className="text-nowrap text-text-muted">
                    Last seen {getEllapsedTime(lastSeen[address])}
                  </p>
                </FeatureEnabled>
              )}

              <CopyTradeSheet data={aggregatedTierStatsQuery.data}>
                <button className="rounded-md border border-[#7C95F0] bg-[#7C95F0]/5 px-2 py-[5px] text-[#7C95F0] hover:bg-[#7C95F0]/10">
                  COPY TRADER
                </button>
              </CopyTradeSheet>
            </div>
          </div>

          <TraderStats traderAddress={address} protocol={protocol} tier={tier} />

          <MainTab
            role="trader-tab"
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
        <title>{formatAddress(address)}</title>
      </Head>

      <div className="flex justify-between px-3 pb-1 pt-4">
        <div className="flex items-center">
          <div className="flex items-center">
            <Identicon
              size={24}
              string={address}
              className="grid size-10 place-items-center overflow-hidden rounded-full border-[2px] border-border-secondary"
            />

            <p className="ml-2">{formatAddress(address)}</p>
          </div>

          <div className="flex items-center gap-3">
            <div className="grid size-6 place-content-center rounded-full">
              {aggregatedTierStatsQuery.isLoading ? (
                <Skeleton className="flex size-6" />
              ) : (
                getTraderTag(aggregatedTierStatsQuery.data?.avg_volume ?? 0)
              )}
            </div>
            <div className="h-3 w-px bg-white/5" />

            <CopyButton text={address} size={16} />

            <FavoritesButton size={16} traderAddress={address} />

            <button onClick={() => copyClipboard(window.location.href)} className="p-1">
              <Share2 size={16} className="stroke-text-muted group-hover:stroke-text" />
            </button>
          </div>
        </div>

        {lastSeen[address] && (
          <p className="text-text-muted">Last seen {getEllapsedTime(lastSeen[address])}</p>
        )}
      </div>

      <div className="flex min-h-0 flex-1">
        {selected === "Stats" ? (
          <div className="custom-scrollbar flex h-full min-w-0 flex-1 flex-col overflow-x-hidden lg:px-8 lg:py-5">
            <TraderStats traderAddress={address} protocol={protocol} tier={tier} />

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
            <OrdersHistoryTable address={address} protocol={protocol} />
          </div>
        ) : (
          <RankStats protocol={protocol} traderAddress={address} />
        )}
      </div>

      <BottomMenu navItems={navItems} initialState={[selected, setSelected]} />
    </div>
  )
}

export default TraderPage
