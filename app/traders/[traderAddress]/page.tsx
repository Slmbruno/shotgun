"use client"

import React, { useEffect, useState } from "react"
import Head from "next/head"
import Link from "next/link"
import { useParams } from "next/navigation"
import { ChartNoAxesColumn, Copy, Crosshair, Radio, Share2, Share2Icon } from "lucide-react"
import { parseAsStringEnum, useQueryState } from "nuqs"
import Identicon from "react-identicons"

import { useIsDesktop } from "../../../hooks"
import { useTierStatsQuery, useTraderActivityFeedQuery } from "../hooks"

import BottomMenu, { BottomMenuRoute } from "../../../components/BottomMenu"
import Dropdown from "../../../components/Dropdown"
import PerpsSwitch from "../../../components/PerpsSwitch"
import { Image } from "../../../components/ui"
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "../../../components/ui/Breadcrumb"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../../../components/ui/Select"
import { Tooltip, TooltipContent, TooltipTrigger } from "../../../components/ui/Tooltip"
import ActivityFeed from "../components/ActivityFeed"
import FavoritesButton from "../components/FavoritesMenu/FavoritesButton"

import { useAccountStore } from "~/stores"
import { envEnabledProtocols, ProtocolKeys, PROTOCOLS } from "../../../constants/protocols"
import { Tier } from "../../../types"
import { copyClipboard, getTimeDifference } from "../../../utils"
import { formatAddress } from "../../../utils/format"
import RankStats from "./RankStats"
import TraderOrdersTable from "./TraderOrdersTable"
import TraderStats from "./TraderStats"
import TraderStatsTable from "./TraderStatsTable"

const navItems: BottomMenuRoute[] = [
  { text: "Stats", Icon: ChartNoAxesColumn },
  { text: "Rank", Icon: Crosshair },
  { text: "Feed", Icon: Radio },
]

const TraderPage = () => {
  const [selected, setSelected] = useState("Stats")

  const [protocol, setProtocol] = useQueryState("protocol", parseAsStringEnum(envEnabledProtocols))

  const lastSeenTraders = useAccountStore((s) => s.lastSeenTraders)
  const { setLastSeenTraders } = useAccountStore((s) => s.actions)

  const isDesktop = useIsDesktop()

  const { traderAddress } = useParams<{ traderAddress: string }>()

  const activityFeedQuery = useTraderActivityFeedQuery(traderAddress, 10, protocol)
  const aggregatedTierStats = useTierStatsQuery(traderAddress, null, Tier.ALL_TIME)

  const availableProtocols = envEnabledProtocols.filter((entry) =>
    aggregatedTierStats.data?.protocols.includes(entry)
  )
  const ProtocolsSelect = () => (
    <Select
      value={protocol ?? "All Protocols"}
      onValueChange={(val: ProtocolKeys | "All Protocols") =>
        setProtocol(val === "All Protocols" ? null : val)
      }
    >
      <SelectTrigger size="sm" className="lg:w-36">
        <SelectValue />
      </SelectTrigger>

      <SelectContent>
        <SelectGroup>
          <SelectItem value="All Protocols">All Protocols</SelectItem>

          {envEnabledProtocols.map((entry, idx) => (
            <SelectItem key={idx} disabled={!availableProtocols.includes(entry)} value={entry}>
              <div className="flex items-center gap-2">
                <Image alt="" src={PROTOCOLS[entry].image} className="size-4 rounded-full" />
                {entry}
              </div>
            </SelectItem>
          ))}
        </SelectGroup>
      </SelectContent>
    </Select>
  )

  // Update last seen only when component unmounts or page changes
  useEffect(() => {
    return () => {
      setLastSeenTraders({ ...lastSeenTraders, [traderAddress]: Date.now() / 1000 })
    }
  }, [])

  if (isDesktop)
    return (
      <div className="flex size-full flex-col">
        <Head>
          <title>{formatAddress(traderAddress)}</title>
        </Head>

        <div className="flex h-full">
          <div className="custom-scrollbar flex h-full min-w-0 flex-1 flex-col overflow-x-hidden p-4 lg:px-8 lg:py-5">
            <div className="mb-4 flex items-center justify-between">
              {/* <Link
            href="/traders"
            className="flex cursor-pointer items-center gap-3 text-text-secondary hover:text-text"
            >
            <ArrowLeft className="size-4" />
            <p className="text-sm font-medium">Explore Traders</p>
            </Link> */}

              <Breadcrumb>
                <BreadcrumbList>
                  <BreadcrumbItem>
                    <BreadcrumbLink asChild>
                      <Link href="/traders">Traders</Link>
                    </BreadcrumbLink>
                  </BreadcrumbItem>
                  <BreadcrumbSeparator />
                  <BreadcrumbItem>
                    <BreadcrumbPage>{formatAddress(traderAddress)}</BreadcrumbPage>
                  </BreadcrumbItem>
                </BreadcrumbList>
              </Breadcrumb>

              <PerpsSwitch />
            </div>

            <div className="flex items-center justify-between">
              <div className="mb-4 flex items-center gap-4">
                <div className="grid h-10 w-10 place-items-center overflow-hidden rounded-full border-[2px] border-border-secondary">
                  <Identicon string={traderAddress} size={40} />
                </div>
                <p className="text-2xl">{formatAddress(traderAddress)}</p>
                <div className="flex items-center gap-2">
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <button
                        className="group p-[10px]"
                        onClick={() => copyClipboard(traderAddress)}
                      >
                        <Copy size={20} className="stroke-text-muted group-hover:stroke-text" />
                      </button>
                    </TooltipTrigger>

                    <TooltipContent>
                      <p>Copy</p>
                    </TooltipContent>
                  </Tooltip>
                  <FavoritesButton traderAddress={traderAddress} />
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
                  <ProtocolsSelect />
                </div>
              </div>

              {lastSeenTraders[traderAddress] &&
                Date.now() / 1000 - lastSeenTraders[traderAddress] > 30 && (
                  <p className="text-text-secondary">
                    Last seen {getTimeDifference(lastSeenTraders[traderAddress])} ago
                  </p>
                )}
            </div>

            <TraderStats traderAddress={traderAddress} protocol={protocol} />

            <TraderOrdersTable address={traderAddress} protocol={protocol} />

            <TraderStatsTable protocol={protocol} />
          </div>

          <div className="flex h-full w-[386px] flex-col border-l border-border-background">
            <Dropdown name="Rank">
              <RankStats
                availableProtocols={availableProtocols}
                protocol={protocol}
                traderAddress={traderAddress}
              />
            </Dropdown>

            <Dropdown name="Activity Feed">
              <ActivityFeed data={activityFeedQuery.data} isLoading={activityFeedQuery.isLoading} />
            </Dropdown>
          </div>
        </div>
      </div>
    )

  return (
    <div className="flex size-full flex-col">
      <Head>
        <title>{formatAddress(traderAddress)}</title>
      </Head>

      <div className="flex px-3 py-2">
        <div className="flex items-center">
          <Identicon
            size={24}
            string={traderAddress}
            className="grid size-10 place-items-center overflow-hidden rounded-full border-[2px] border-border-secondary"
          />

          <p className="ml-2 mr-3">{formatAddress(traderAddress)}</p>
        </div>

        <div className="flex gap-4">
          <FavoritesButton size={16} traderAddress={traderAddress} />
          <button onClick={() => copyClipboard(traderAddress)}>
            <Copy size={16} className="stroke-text-muted" />
          </button>
          <button onClick={() => {}}>
            <Share2Icon size={16} className="stroke-text-muted" />
          </button>
        </div>
      </div>

      <div className="flex min-h-0 flex-1">
        {selected === "Stats" ? (
          <div className="custom-scrollbar flex h-full min-w-0 flex-1 flex-col overflow-x-hidden lg:px-8 lg:py-5">
            <TraderStats traderAddress={traderAddress} protocol={protocol} />

            <TraderOrdersTable address={traderAddress} protocol={protocol} />

            <TraderStatsTable protocol={protocol} />
          </div>
        ) : selected === "Rank" ? (
          <div className="grid size-full">
            <RankStats
              availableProtocols={availableProtocols}
              protocol={protocol}
              traderAddress={traderAddress}
            />
          </div>
        ) : (
          <ActivityFeed data={activityFeedQuery.data} isLoading={activityFeedQuery.isLoading} />
        )}
      </div>

      <BottomMenu navItems={navItems} initialState={[selected, setSelected]} />
    </div>
  )
}

export default TraderPage
