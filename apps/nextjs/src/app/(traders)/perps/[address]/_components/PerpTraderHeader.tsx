"use client"

import React, { useMemo } from "react"
import { useParams, useRouter } from "next/navigation"
import { ArrowLeft, Edit, Share2 } from "lucide-react"

import usePerpTraderParams from "../_hooks/usePerpTraderParams"
import { useGetAllFavoritesQuery } from "@shotgun/hooks/favorites"
import { useTierStatsQuery } from "@shotgun/hooks/perps"

import TraderOptions from "~/app/(traders)/_components/TraderOptions"
import { FavoritesButton } from "~/app/(traders)/favorites/_components"
import { FeatureEnabled } from "~/components/FeatureEnabled"
import Identicon from "~/components/Identicon"
import { Image, Skeleton, TabSwitch } from "~/components/ui"
import CopyButton from "~/components/ui/CopyButton"
import { Tooltip, TooltipContent, TooltipTrigger } from "~/components/ui/Tooltip"

import { PROTOCOLS } from "@shotgun/constants/protocols"
import { Tier, TraderType } from "@shotgun/types"
import { cn, getEllapsedTime, getTraderTag } from "@shotgun/utils"
import { formatAddress } from "@shotgun/utils/format"
import { useAccountStore } from "@shotgun/zustand"

import { apiBaseUrl, shotgunApiBaseUrl } from "~/constants"
import { envEnabledProtocols } from "~/constants/protocols"
import { useIsDesktop } from "~/context/ScreenWidthProvider"
import { copyClipboard } from "~/utils"
import CopyTradeSheet from "./CopyTradeSheet"

const PerpTraderHeader = () => {
  const [{ protocol }, setParams] = usePerpTraderParams()

  const lastSeen = useAccountStore((s) => s.lastSeenTraders)
  const { address } = useParams<{ address: string }>()

  const isDesktop = useIsDesktop()
  const router = useRouter()

  const favoritesQuery = useGetAllFavoritesQuery(shotgunApiBaseUrl, { type: TraderType.PERPS })
  const aggregatedTierStatsQuery = useTierStatsQuery(apiBaseUrl, {
    address,
    protocol: null,
    tier: Tier.ALL_TIME,
  })

  const availableProtocols = envEnabledProtocols.filter((entry) =>
    aggregatedTierStatsQuery.data?.protocols.includes(entry)
  )

  const favoriteUser = useMemo(
    () => favoritesQuery.data?.find((t) => t.wallet === address),
    [address, favoritesQuery.data]
  )

  if (isDesktop)
    return (
      <div className="mb-4 flex items-center justify-between gap-20">
        <div className="flex items-center gap-3 truncate">
          <button
            // href="/perps"
            onClick={() => router.back()}
            className="flex cursor-pointer items-center gap-3 text-[#777E8C] hover:text-white"
          >
            <ArrowLeft className="size-5" />
          </button>

          <div className="flex items-center gap-2">
            <Identicon string={address} size={32} />

            <div className="flex flex-col truncate">
              {favoritesQuery.isLoading ? (
                <Skeleton className="h-5 w-24" />
              ) : (
                <p className="truncate">
                  {favoriteUser ? favoriteUser.name : formatAddress(address)}
                </p>
              )}
              <div className="flex items-center gap-1">
                <p className="text-xs text-[#A1A1AA]">{formatAddress(address)}</p>
                <CopyButton text={address} size={12} />
              </div>
            </div>
          </div>

          {aggregatedTierStatsQuery.isLoading ? (
            <Skeleton className="flex size-4 rounded-full" />
          ) : (
            getTraderTag(aggregatedTierStatsQuery.data?.avg_volume ?? 0)
          )}

          <div className="h-4 w-px bg-border-secondary" />

          <FavoritesButton
            size={16}
            traderAddress={address}
            name={favoriteUser?.name}
            type={TraderType.PERPS}
          />

          <Tooltip>
            <TooltipTrigger asChild>
              <button onClick={() => copyClipboard(window.location.href)} className="p-1">
                <Share2 size={16} className="stroke-white/30 group-hover:stroke-text" />
              </button>
            </TooltipTrigger>

            <TooltipContent>
              <p>Share</p>
            </TooltipContent>
          </Tooltip>

          <FeatureEnabled featureFlag="QA_TESTING">
            <Tooltip>
              <TooltipTrigger asChild>
                <button className="p-1">
                  <Edit size={16} className="stroke-white/30 group-hover:stroke-text" />
                </button>
              </TooltipTrigger>

              <TooltipContent>
                <p>Edit</p>
              </TooltipContent>
            </Tooltip>
          </FeatureEnabled>

          <TraderOptions />

          <div className="h-4 w-px bg-border-secondary" />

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
        </div>

        <div className="flex items-center gap-4">
          <FeatureEnabled featureFlag="DEV_ENV">
            {lastSeen[address] && (
              <p className="text-nowrap text-muted-foreground">
                Last seen {getEllapsedTime(lastSeen[address])}
              </p>
            )}
          </FeatureEnabled>

          <FeatureEnabled featureFlag="QA_TESTING">
            <CopyTradeSheet data={aggregatedTierStatsQuery.data}>
              <button className="rounded-md border border-[#7C95F0] bg-[#7C95F0]/5 px-2 py-[5px] text-[#7C95F0] hover:bg-[#7C95F0]/10">
                Copy Trader
              </button>
            </CopyTradeSheet>
          </FeatureEnabled>
        </div>
      </div>
    )

  return (
    <div>
      <div className="flex justify-between px-3 py-4">
        <div className="flex items-center">
          <div className="flex items-center gap-2">
            <Identicon string={address} size={32} />

            <div className="flex flex-col truncate">
              <div className="flex items-center gap-1">
                {favoritesQuery.isLoading ? (
                  <Skeleton className="h-5 w-24" />
                ) : (
                  <p className="truncate">
                    {favoriteUser ? favoriteUser.name : formatAddress(address)}
                  </p>
                )}

                <div className="grid size-6 place-content-center rounded-full">
                  {aggregatedTierStatsQuery.isLoading ? (
                    <Skeleton className="flex size-6" />
                  ) : (
                    getTraderTag(aggregatedTierStatsQuery.data?.avg_volume ?? 0)
                  )}
                </div>
              </div>

              <div className="flex items-center gap-1">
                <p className="text-xs text-[#A1A1AA]">{formatAddress(address)}</p>
                <CopyButton text={address} size={12} />
              </div>
            </div>
          </div>

          <TraderOptions />
        </div>

        <FeatureEnabled featureFlag="QA_TESTING">
          <CopyTradeSheet data={aggregatedTierStatsQuery.data}>
            <button className="rounded-md border border-[#7C95F0] bg-[#7C95F0]/5 px-2 py-[5px] text-[#7C95F0] hover:bg-[#7C95F0]/10">
              Copy Trader
            </button>
          </CopyTradeSheet>
        </FeatureEnabled>
      </div>

      <div className="px-3 py-1">
        <TabSwitch
          activeTab={availableProtocols[0] ?? ""} // todo
          onChange={() => {}}
          tabs={availableProtocols.map((entry) => ({ label: PROTOCOLS[entry].name, value: entry }))}
        />
      </div>
    </div>
  )
}

export default PerpTraderHeader
