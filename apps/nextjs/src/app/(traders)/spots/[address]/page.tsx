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
} from "lucide-react"
import { parseAsStringEnum, useQueryState } from "nuqs"

import { useIsDesktop } from "../../../../hooks"
import { useGetFavorites } from "../../favorites/_hooks"
import { useTierStatsQuery } from "@shotgun/hooks/perps"
import { useSpotAddressStatsQuery } from "@shotgun/hooks/spots"

import BottomMenu, { BottomMenuRoute } from "../../../../components/BottomMenu"
import { Tooltip, TooltipContent, TooltipTrigger } from "../../../../components/ui/Tooltip"
import MainTab from "../../perps/_components/MainTab"
import CopyTradeSheet from "../../perps/[address]/_components/CopyTradeSheet"
import SpotStats from "./_components/SpotStats"
import TokenPerformanceTable from "./_components/TokenPerformanceTable"
import TradeActivityTable from "./_components/TradeActivityTable"
import FavoritesButton from "~/app/(traders)/favorites/_components/FavoritesButton"
import { FeatureEnabled } from "~/components/FeatureEnabled"
import Identicon from "~/components/Identicon"
import { Button, Skeleton, UnderlineTab } from "~/components/ui"
import CopyButton from "~/components/ui/CopyButton"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "~/components/ui/Select"

import { Tier, tierLabelMap } from "@shotgun/types"
import { ChainKeys } from "@shotgun/types/chains"
import { getEllapsedTime, getTraderTag } from "@shotgun/utils"
import { formatAddress } from "@shotgun/utils/format"

import { env } from "~/env"
import { useAccountStore } from "~/stores"
import { copyClipboard } from "~/utils"

const navItems: BottomMenuRoute[] = [
  { text: "Stats", Icon: ChartNoAxesColumn },
  { text: "Order History", Icon: Book },
  { text: "Rank", Icon: Award },
]

const tabs = ["Token Performance", "Trader Activity"]
type Tab = (typeof tabs)[number]

if (env.NEXT_PUBLIC_DEV_ENV === "true") {
  tabs.push("Trader Stats", "Related Wallets")
}

const SpotTraderPage = () => {
  const [tier, setTier] = useQueryState(
    "tier",
    parseAsStringEnum(Object.values(Tier)).withDefault(Tier.WEEK)
  )

  const [selected, setSelected] = useState("Stats")
  const [activeTab, setActiveTab] = useState<Tab>("Token Performance")

  const { address } = useParams<{ address: string }>()

  const isDesktop = useIsDesktop()

  const lastSeen = useAccountStore((s) => s.lastSeenTraders)
  const aggregatedTierStatsQuery = useTierStatsQuery(
    env.NEXT_PUBLIC_DEV_ENV === "true" ? "" : address,
    null,
    tier
  )
  const spotAddressStatsQuery = useSpotAddressStatsQuery({ address, tier, chain: ChainKeys.SOLANA })

  const statsQuery =
    env.NEXT_PUBLIC_DEV_ENV === "true" ? spotAddressStatsQuery : aggregatedTierStatsQuery

  const favoritesQuery = useGetFavorites()

  const favoriteUser = useMemo(
    () => favoritesQuery.data?.find((t) => t.user_wallet_address === address),
    [favoritesQuery.data, address]
  )

  const renderContent = () => {
    if (activeTab === "Token Performance") {
      return <TokenPerformanceTable address={address} />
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
          <title>{formatAddress(address)}</title>
        </Head>

        <div className="mb-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link
              href="/spots"
              className="flex cursor-pointer items-center gap-3 text-text-secondary hover:text-text"
            >
              <ArrowLeft className="size-6" />
            </Link>
            <Identicon string={address} size={24} />
            {favoritesQuery.isLoading ? (
              <Skeleton className="h-8 w-40" />
            ) : favoriteUser ? (
              <div className="flex items-end gap-2 truncate">
                <p className="truncate text-base">{favoriteUser.user_name}</p>
                <p className="text-xs text-[#777E8C]">({formatAddress(address)})</p>
              </div>
            ) : (
              <p className="text-base">{formatAddress(address)}</p>
            )}
            {statsQuery.isLoading ? (
              <Skeleton className="flex size-4 rounded-full" />
            ) : (
              getTraderTag(statsQuery.data?.avg_volume ?? 0)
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

            <Select defaultValue={tier} onValueChange={(val) => setTier(val as Tier)}>
              <SelectTrigger size="sm" className="lg:w-24">
                <SelectValue placeholder="Sort By" />
              </SelectTrigger>
              <SelectContent>
                {Object.values(Tier)
                  .filter((tier) => tier === Tier.WEEK || tier === Tier.MONTH)
                  .map((entry) => (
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
                <p className="text-text-muted">Last seen {getEllapsedTime(lastSeen[address])}</p>
              </FeatureEnabled>
            )}

            <FeatureEnabled featureFlag="QA_TESTING">
              <CopyTradeSheet data={statsQuery.data}>
                <button className="rounded-md border border-[#7C95F0] bg-[#7C95F0]/5 px-2 py-[5px] text-[#7C95F0] hover:bg-[#7C95F0]/10">
                  COPY TRADER
                </button>
              </CopyTradeSheet>
            </FeatureEnabled>
          </div>
        </div>

        <SpotStats address={address} protocol={null} tier={tier} />

        <div className="flex items-center justify-between">
          <MainTab
            role="spots-tab"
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
            <CopyButton text={address} size={16} />
            <FavoritesButton size={16} traderAddress={address} />

            <button onClick={() => copyClipboard(window.location.href)}>
              <Share2 size={16} className="stroke-text-muted group-hover:stroke-text" />
            </button>
          </div>
        </div>

        <CopyTradeSheet data={statsQuery.data}>
          <button className="rounded-md border border-[#7C95F0] bg-[#7C95F0]/5 px-2 py-[5px] text-[#7C95F0] hover:bg-[#7C95F0]/10">
            COPY TRADER
          </button>
        </CopyTradeSheet>
      </div>

      {lastSeen[address] && (
        <p className="ml-4 text-text-muted">Last seen {getEllapsedTime(lastSeen[address])}</p>
      )}

      <div className="flex min-h-0 flex-1">
        <div className="custom-scrollbar flex h-full min-w-0 flex-1 flex-col overflow-x-hidden lg:px-8 lg:py-5">
          <SpotStats address={address} protocol={null} tier={tier} />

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
      </div>

      <BottomMenu navItems={navItems} initialState={[selected, setSelected]} />
    </div>
  )
}

export default SpotTraderPage
