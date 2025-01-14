"use client"

import React, { useMemo, useState } from "react"
import Head from "next/head"
import Link from "next/link"
import { useParams } from "next/navigation"
import {
  ArrowLeft,
  Award,
  Book,
  ChartNoAxesColumn,
  Edit,
  Filter,
  OctagonX,
  Share2,
  Target,
} from "lucide-react"
import { parseAsStringEnum, useQueryState } from "nuqs"

import { useIsDesktop } from "../../../hooks"
import { useTierStatsQuery } from "~/app/traders/hooks"
import useGetFavorites from "~/app/traders/hooks/favorites/useGetFavorites"

import BottomMenu, { BottomMenuRoute } from "../../../components/BottomMenu"
import { Tooltip, TooltipContent, TooltipTrigger } from "../../../components/ui/Tooltip"
import SpotStats from "./_components/SpotStats"
import TokenPerformanceTable from "./_components/TokenPerformanceTable"
import TradeActivityTable from "./_components/TradeActivityTable"
import OrdersHistoryTable from "~/app/traders/[traderAddress]/_components/OrdersHistoryTable"
import QuickCopySheet from "~/app/traders/[traderAddress]/_components/QuickCopySheet"
import RankStats from "~/app/traders/[traderAddress]/_components/RankStats"
import FavoritesButton from "~/app/traders/components/FavoritesMenu/FavoritesButton"
import MainTab from "~/app/traders/components/MainTab"
import Identicon from "~/components/Identicon"
import { Button, Skeleton, UnderlineTab } from "~/components/ui"
import CopyButton from "~/components/ui/CopyButton"

import { getTraderTag } from "~/app/traders/[traderAddress]/utils"
import { FEATURE_FlAGS } from "~/lib/featureFlags"
import { useAccountStore } from "~/stores"
import { Tier } from "~/types"
import { envEnabledProtocols } from "../../../constants/protocols"
import { copyClipboard, getEllapsedTime } from "../../../utils"
import { formatAddress } from "../../../utils/format"

const navItems: BottomMenuRoute[] = [
  { text: "Stats", Icon: ChartNoAxesColumn },
  { text: "Order History", Icon: Book },
  { text: "Rank", Icon: Award },
]

const tabs = ["Token Performance", "Trader Activity"]
type Tab = (typeof tabs)[number]

if (FEATURE_FlAGS.DEV_ENV === "true") {
  tabs.push("Trader Stats", "Related Wallets")
}

const SpotTraderPage = () => {
  const [selected, setSelected] = useState("Stats")
  const [activeTab, setActiveTab] = useState<Tab>("Token Performance")

  const { spotAddress } = useParams<{ spotAddress: string }>()
  const [protocol] = useQueryState("protocol", parseAsStringEnum(envEnabledProtocols))

  const isDesktop = useIsDesktop()

  const lastSeen = useAccountStore((s) => s.lastSeenTraders)

  const favoritesQuery = useGetFavorites()
  const aggregatedTierStatsQuery = useTierStatsQuery(spotAddress, null, Tier.ALL_TIME)

  const favoriteUser = useMemo(
    () => favoritesQuery.data?.find((t) => t.user_wallet_address === spotAddress),
    [favoritesQuery.data, spotAddress]
  )

  const renderContent = () => {
    if (activeTab === "Token Performance") {
      return <TokenPerformanceTable />
    }

    if (activeTab === "Trader Activity") {
      return <TradeActivityTable />
    }

    return (
      <div className="grid size-full place-content-center rounded-lg bg-white/[0.02] text-text-muted">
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
              href="/spot-traders"
              className="flex cursor-pointer items-center gap-3 text-text-secondary hover:text-text"
            >
              <ArrowLeft className="size-6" />
            </Link>

            <Identicon string={spotAddress} size={24} />

            {favoritesQuery.isLoading ? (
              <Skeleton className="h-8 w-40" />
            ) : favoriteUser ? (
              <div className="flex items-end gap-2 truncate">
                <p className="truncate text-base">{favoriteUser?.user_name}</p>
                <p className="text-xs text-[#777E8C]">({formatAddress(spotAddress)})</p>
              </div>
            ) : (
              <p className="text-base">{formatAddress(spotAddress)}</p>
            )}

            {aggregatedTierStatsQuery.isLoading ? (
              <Skeleton className="flex size-4 rounded-full" />
            ) : (
              getTraderTag(aggregatedTierStatsQuery.data?.avg_volume || 0)
            )}

            <div className="mr-1 h-4 w-px bg-border-secondary" />

            <CopyButton text={spotAddress} size={16} />

            <FavoritesButton size={16} traderAddress={spotAddress} name={favoriteUser?.user_name} />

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
          </div>

          <div className="flex items-center gap-4">
            {lastSeen[spotAddress] && FEATURE_FlAGS.DEV_ENV === "true" && (
              <p className="text-text-muted">Last seen {getEllapsedTime(lastSeen[spotAddress])}</p>
            )}
            <QuickCopySheet data={aggregatedTierStatsQuery.data}>
              <Button className="gap-2" size="sm">
                <Target className="size-4 shrink-0 stroke-black" />
                <span className="text-white">COPY TRADER</span>
              </Button>
            </QuickCopySheet>
          </div>
        </div>

        <SpotStats traderAddress={spotAddress} protocol={protocol} />

        <div className="flex items-center justify-between">
          <MainTab
            role="spot-traders-tab"
            color="bg-primary"
            className="mb-6 ml-4 w-fit"
            activeTab={activeTab}
            onChange={setActiveTab}
            tabs={tabs.map((tab) => ({ value: tab, label: tab }))}
          />

          <Button variant="outline" size="sm" className="gap-2">
            <Filter size={16} className="stroke-text-secondary" />
            Filters
          </Button>
        </div>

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
            <Identicon
              size={24}
              string={spotAddress}
              className="grid size-10 place-items-center overflow-hidden rounded-full border-[2px] border-border-secondary"
            />

            <p className="ml-2">{formatAddress(spotAddress)}</p>
          </div>

          <div className="flex items-center gap-3">
            <CopyButton text={spotAddress} size={16} />
            <FavoritesButton size={16} traderAddress={spotAddress} />

            <button onClick={() => copyClipboard(window.location.href)}>
              <Share2 size={16} className="stroke-text-muted group-hover:stroke-text" />
            </button>
          </div>
        </div>

        <QuickCopySheet data={aggregatedTierStatsQuery.data}>
          <button className="mx-auto w-20 rounded-md border border-[#7C95F0] bg-[#7C95F0]/5 py-[5px] text-[#7C95F0] hover:bg-[#7C95F0]/10">
            <Target className="size-4 shrink-0 stroke-black" />
            <span className="text-white">COPY TRADER</span>
          </button>
        </QuickCopySheet>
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
