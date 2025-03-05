"use client"

import React, { useMemo } from "react"
import { useParams, useRouter } from "next/navigation"
import { ArrowLeft, Edit, Share2 } from "lucide-react"

import useSpotAddressQueryState from "../_hooks/useSpotAddressQueryState"
import { useGetAllFavoritesQuery, useUpdateFavoriteMutation } from "@shotgun/hooks/favorites"
import { useSpotAddressStatsQuery } from "@shotgun/hooks/spot"

import TraderOptions from "~/app/(traders)/_components/TraderOptions"
import { FavoritesButton } from "~/app/(traders)/favorites/_components"
import CopyTradeSheet from "~/app/(traders)/perps/[address]/_components/CopyTradeSheet"
import { FeatureEnabled } from "~/components/FeatureEnabled"
import Identicon from "~/components/Identicon"
import { Skeleton } from "~/components/ui"
import CopyButton from "~/components/ui/CopyButton"
import InlineEditableText from "~/components/ui/InlineEditableText"
import { Tooltip, TooltipContent, TooltipTrigger } from "~/components/ui/Tooltip"

import { TraderType } from "@shotgun/types"
import { ChainKeys } from "@shotgun/types/chains"
import { getEllapsedTime, getSpotTag } from "@shotgun/utils"
import { formatAddress } from "@shotgun/utils/format"
import { useAccountStore } from "@shotgun/zustand"

import { shotgunApiBaseUrl, spotApiBaseUrl } from "~/constants"
import { useIsDesktop } from "~/context/ScreenWidthProvider"
import { copyClipboard } from "~/utils"

const SpotTraderHeader = () => {
  const [{ tier }] = useSpotAddressQueryState()

  const { address } = useParams<{ address: string }>()

  const router = useRouter()
  const isDesktop = useIsDesktop()

  const lastSeen = useAccountStore((s) => s.lastSeenTraders)

  const { mutate: updateFavorite } = useUpdateFavoriteMutation(shotgunApiBaseUrl)
  const favoritesQuery = useGetAllFavoritesQuery(shotgunApiBaseUrl, { type: TraderType.SPOT })
  const spotAddressStatsQuery = useSpotAddressStatsQuery(spotApiBaseUrl, {
    address,
    tier,
    chain: ChainKeys.SOLANA,
  })

  const favoriteUser = useMemo(
    () => favoritesQuery.data?.find((t) => t.wallet === address),
    [address, favoritesQuery.data]
  )

  if (isDesktop)
    return (
      <div className="mb-4 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button
            // href="/spot"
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
              ) : favoriteUser ? (
                <InlineEditableText
                  text={favoriteUser.name ?? formatAddress(address)}
                  onUpdate={(name) => updateFavorite({ id: favoriteUser._id, name })}
                />
              ) : (
                <p className="truncate">{formatAddress(address)}</p>
              )}

              <div className="flex items-center gap-1">
                <p className="text-xs text-[#A1A1AA]">{formatAddress(address)}</p>
                <CopyButton text={address} size={12} />
              </div>
            </div>
          </div>

          {spotAddressStatsQuery.isLoading ? (
            <Skeleton className="flex size-4 rounded-full" />
          ) : (
            getSpotTag(spotAddressStatsQuery.data?.avg_order ?? 0)
          )}

          <div className="mr-1 h-4 w-px bg-border-secondary" />

          <FavoritesButton
            size={16}
            traderAddress={address}
            name={favoriteUser?.name}
            type={TraderType.SPOT}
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
        </div>

        <div className="flex items-center gap-4">
          {lastSeen[address] && (
            <FeatureEnabled featureFlag="DEV_ENV">
              <p className="text-muted-foreground">
                Last seen {getEllapsedTime(lastSeen[address])}
              </p>
            </FeatureEnabled>
          )}

          <FeatureEnabled featureFlag="QA_TESTING">
            <CopyTradeSheet data={spotAddressStatsQuery.data}>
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

          <FavoritesButton size={16} traderAddress={address} type={TraderType.SPOT} />

          <button onClick={() => copyClipboard(window.location.href)}>
            <Share2 size={16} className="stroke-text-muted group-hover:stroke-text" />
          </button>
        </div>
      </div>

      {lastSeen[address] && (
        <p className="ml-4 text-muted-foreground">Last seen {getEllapsedTime(lastSeen[address])}</p>
      )}
    </div>
  )
}

export default SpotTraderHeader
