"use client"

import React, { useMemo } from "react"
import Link from "next/link"
import { useParams } from "next/navigation"
import { ArrowLeft, Edit, Share2 } from "lucide-react"

import useSpotTraderParams from "../_hooks/useSpotTraderParams"
import { useTierStatsQuery } from "@shotgun/hooks/perps"
import { useSpotAddressStatsQuery } from "@shotgun/hooks/spots"
import { useGetFavorites } from "~/app/(traders)/favorites/_hooks"
import { useIsDesktop } from "~/hooks"

import TraderOptions from "~/app/(traders)/_components/TraderOptions"
import { FavoritesButton } from "~/app/(traders)/favorites/_components"
import CopyTradeSheet from "~/app/(traders)/perps/[address]/_components/CopyTradeSheet"
import { FeatureEnabled } from "~/components/FeatureEnabled"
import Identicon from "~/components/Identicon"
import { Skeleton } from "~/components/ui"
import CopyButton from "~/components/ui/CopyButton"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "~/components/ui/Select"
import { Tooltip, TooltipContent, TooltipTrigger } from "~/components/ui/Tooltip"

import { Tier, tierLabelMap } from "@shotgun/types"
import { ChainKeys } from "@shotgun/types/chains"
import { getEllapsedTime, getTraderTag } from "@shotgun/utils"
import { formatAddress } from "@shotgun/utils/format"
import { useAccountStore } from "@shotgun/zustand"

import { apiBaseUrl, spotApiBaseUrl } from "~/constants"
import { env } from "~/env"
import { copyClipboard } from "~/utils"

const SpotTraderHeader = () => {
  const [{ tier }, setParams] = useSpotTraderParams()

  const { address } = useParams<{ address: string }>()

  const isDesktop = useIsDesktop()

  const lastSeen = useAccountStore((s) => s.lastSeenTraders)

  const favoritesQuery = useGetFavorites()
  const aggregatedTierStatsQuery = useTierStatsQuery(apiBaseUrl, {
    address: env.NEXT_PUBLIC_DEV_ENV === "true" ? "" : address,
    protocol: null,
    tier,
  })

  const spotAddressStatsQuery = useSpotAddressStatsQuery(spotApiBaseUrl, {
    address,
    tier,
    chain: ChainKeys.SOLANA,
  })

  const favoriteUser = useMemo(
    () => favoritesQuery.data?.find((t) => t.user_wallet_address === address),
    [address, favoritesQuery.data]
  )

  const statsQuery =
    env.NEXT_PUBLIC_DEV_ENV === "true" ? spotAddressStatsQuery : aggregatedTierStatsQuery

  if (isDesktop)
    return (
      <div className="mb-4 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link
            href="/spots"
            className="flex cursor-pointer items-center gap-3 text-[#777E8C] hover:text-white"
          >
            <ArrowLeft className="size-5" />
          </Link>

          <div className="flex items-center gap-2">
            <Identicon string={address} size={32} />

            <div className="flex flex-col truncate">
              {favoritesQuery.isLoading ? (
                <Skeleton className="h-5 w-24" />
              ) : (
                <p className="truncate">
                  {favoriteUser ? favoriteUser.user_name : formatAddress(address)}
                </p>
              )}
              <div className="flex items-center gap-1">
                <p className="text-xs text-[#A1A1AA]">{formatAddress(address)}</p>
                <CopyButton text={address} size={12} />
              </div>
            </div>
          </div>

          {statsQuery.isLoading ? (
            <Skeleton className="flex size-4 rounded-full" />
          ) : (
            getTraderTag(statsQuery.data?.avg_volume ?? 0)
          )}

          <div className="mr-1 h-4 w-px bg-border-secondary" />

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
                  <Edit size={16} className="stroke-white/30 group-hover:stroke-text" />
                </button>
              </TooltipTrigger>

              <TooltipContent>
                <p>Edit</p>
              </TooltipContent>
            </Tooltip>
          </FeatureEnabled>

          <TraderOptions />

          <Select defaultValue={tier} onValueChange={(val) => setParams({ tier: val as Tier })}>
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
    )

  return (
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

      {lastSeen[address] && (
        <p className="ml-4 text-text-muted">Last seen {getEllapsedTime(lastSeen[address])}</p>
      )}
    </div>
  )
}

export default SpotTraderHeader
