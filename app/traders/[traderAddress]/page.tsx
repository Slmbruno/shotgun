"use client"

import React, { useEffect, useMemo, useState } from "react"
import Head from "next/head"
import Image from "next/image"
import Link from "next/link"
import { useParams } from "next/navigation"
import {
  ArrowLeft,
  Award,
  Book,
  ChartNoAxesColumn,
  Edit,
  OctagonX,
  Share2,
  Target,
} from "lucide-react"
import { parseAsStringEnum, useQueryState } from "nuqs"

import { useIsDesktop } from "../../../hooks"
import { useTierStatsQuery, useTraderActivityFeedQuery } from "../hooks"
import useGetFavorites from "../hooks/favorites/useGetFavorites"
import { useTraderTradesQuery } from "~/app/orders/hooks"

import BottomMenu, { BottomMenuRoute } from "../../../components/BottomMenu"
import { Tooltip, TooltipContent, TooltipTrigger } from "../../../components/ui/Tooltip"
import ActivityFeed from "../components/ActivityFeed"
import MainTab from "../components/MainTab"
import OpenOrdersTable from "./_components/OpenOrdersTable"
import OrdersHistoryTable from "./_components/OrdersHistoryTable"
import QuickCopySheet from "./_components/QuickCopySheet"
import RankStats from "./_components/RankStats"
import TraderStats from "./_components/TraderStats"
import FavoritesButton from "~/app/favorites/_components/FavoritesButton"
import Identicon from "~/components/Identicon"
import Loader from "~/components/Loader"
import { Button, Skeleton, UnderlineTab } from "~/components/ui"
import CopyButton from "~/components/ui/CopyButton"

import { FEATURE_FlAGS } from "~/lib/featureFlags"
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

const tabs = ["Open Orders", "Order History"]

if (FEATURE_FlAGS.DEV_ENV === "true") {
  tabs.push("Trader Stats", "Activity Feed", "Transactions", "Related Wallets")
}

type Tab = (typeof tabs)[number]

const TraderPage = () => {
  const [selected, setSelected] = useState("Stats")
  const [activeTab, setActiveTab] = useState<Tab | null>(null)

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

  const favoriteUser = useMemo(
    () => favoritesQuery.data?.find((t) => t.user_wallet_address === traderAddress),
    [favoritesQuery.data, traderAddress]
  )

  const { data: tableData, isLoading } = useTraderTradesQuery(traderAddress, protocol)

  useEffect(() => {
    if (!isLoading && tableData) {
      setActiveTab(
        tableData.filter((e) => e.status === "OPEN").length > 0 ? "Open Orders" : "Order History"
      )
    }
  }, [isLoading, tableData])

  const renderContent = () => {
    if (!activeTab) {
      return <Loader className="grid size-full place-content-center" />
    }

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
                className="flex cursor-pointer items-center gap-3 text-[#777E8C] hover:text-white"
              >
                <ArrowLeft className="size-5" />
              </Link>

              <Identicon string={traderAddress} size={24} />

              {favoritesQuery.isLoading ? (
                <Skeleton className="h-8 w-40" />
              ) : favoriteUser ? (
                <div className="flex items-center gap-2 truncate">
                  <p className="truncate text-base">{favoriteUser?.user_name}</p>
                  <p className="text-xs text-[#777E8C]">({formatAddress(traderAddress)})</p>
                </div>
              ) : (
                <p className="text-base">{formatAddress(traderAddress)}</p>
              )}

              {aggregatedTierStatsQuery.isLoading ? (
                <Skeleton className="flex size-4 rounded-full" />
              ) : (
                getTraderTag(aggregatedTierStatsQuery.data?.avg_volume || 0)
              )}

              <div className="mr-1 h-4 w-px bg-border-secondary" />

              <CopyButton text={traderAddress} size={16} />

              <FavoritesButton
                size={16}
                traderAddress={traderAddress}
                name={favoriteUser?.user_name}
              />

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

              {FEATURE_FlAGS.DEV_ENV === "true" && (
                <>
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
                </>
              )}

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
                        "size-6 shrink-0 rounded-full bg-black transition-all hover:scale-110",
                        protocol === entry ? "border-primary" : "border-border",
                        { "-ml-2": index > 0 }
                      )}
                    />
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center gap-4">
              {lastSeen[traderAddress] && FEATURE_FlAGS.DEV_ENV === "true" && (
                <p className="text-nowrap text-text-muted">
                  Last seen {getEllapsedTime(lastSeen[traderAddress])}
                </p>
              )}

              <QuickCopySheet data={aggregatedTierStatsQuery.data}>
                <Button className="gap-2" size="sm">
                  <Target className="size-4 shrink-0 stroke-black" />
                  <span className="text-white">COPY TRADER</span>
                </Button>
              </QuickCopySheet>
            </div>
          </div>

          <TraderStats traderAddress={traderAddress} protocol={protocol} />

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
