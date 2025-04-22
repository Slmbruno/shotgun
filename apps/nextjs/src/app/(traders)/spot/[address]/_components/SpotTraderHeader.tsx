"use client"

import React, { useMemo } from "react"
import { useParams, useRouter } from "next/navigation"
import { ArrowLeft, Edit, Share2 } from "lucide-react"

import useSpotAddressQueryState from "../_hooks/useSpotAddressQueryState"
import { useGetAllFavoritesQuery, useUpdateFavoriteMutation } from "@shotgun/hooks/favorites"
import { useSpotAddressStatsQuery } from "@shotgun/hooks/spot"

import TraderOptions from "~/app/(traders)/_components/TraderOptions"
import { FavoritesButton } from "~/app/(traders)/favorites/_components"
import UserAvatar from "~/app/(traders)/perps/_components/UserAvatar"
import CopyTradeSheet from "~/app/(traders)/perps/[address]/_components/CopyTradeSheet"
import { FeatureEnabled } from "~/components/FeatureEnabled"
import Identicon from "~/components/Identicon"
import { Skeleton } from "~/components/ui"
import CopyButton from "~/components/ui/CopyButton"
import InlineEditableText from "~/components/ui/InlineEditableText"
import { Tooltip, TooltipContent, TooltipTrigger } from "~/components/ui/Tooltip"

import { TraderType } from "@shotgun/types"
import { ChainKeys } from "@shotgun/types/chains"
import { getSpotTag } from "@shotgun/utils"
import { formatAddress } from "@shotgun/utils/format"

import { apiBaseUrl, spotApiBaseUrl } from "~/constants"
import { useIsDesktop } from "~/context/ScreenWidthProvider"
import { copyClipboard } from "~/utils"

const SpotTraderHeader = () => {
  const [{ tier }] = useSpotAddressQueryState()

  const { address } = useParams<{ address: string }>()

  const router = useRouter()
  const isDesktop = useIsDesktop()

  const { mutate: updateFavorite } = useUpdateFavoriteMutation(apiBaseUrl)
  const favoritesQuery = useGetAllFavoritesQuery(apiBaseUrl, { type: TraderType.SPOT })
  const spotAddressStatsQuery = useSpotAddressStatsQuery(spotApiBaseUrl, {
    address,
    tier,
    chain: ChainKeys.SOLANA,
  })

  const favoriteUser = useMemo(
    () => favoritesQuery.data?.find((t) => t.wallet === address),
    [address, favoritesQuery.data]
  )

  if (isDesktop) {
    return (
      <div className="mb-4 flex items-center justify-between">
        <div className="flex items-center gap-3 truncate">
          <button
            // href="/spot"
            onClick={() => router.back()}
            className="text-muted-foreground hover:text-foreground flex cursor-pointer items-center gap-3"
          >
            <ArrowLeft className="size-5" />
          </button>

          <div className="flex items-center gap-2">
            {spotAddressStatsQuery.isLoading ? (
              <Skeleton className="flex size-8 rounded-full" />
            ) : (
              <UserAvatar
                size={32}
                address={address}
                volume={spotAddressStatsQuery.data?.avg_order ?? 0} // TODO: remove this
                hasOpenTrade={false}
              />
            )}

            <div className="flex flex-col truncate">
              {favoritesQuery.isLoading ? (
                <Skeleton className="h-5 w-24" />
              ) : favoriteUser ? (
                <InlineEditableText
                  className="font-medium"
                  text={favoriteUser.name ?? formatAddress(address)}
                  onUpdate={(name) => updateFavorite({ id: favoriteUser._id, name })}
                />
              ) : (
                <p className="truncate font-medium">{formatAddress(address)}</p>
              )}

              <div className="flex items-center gap-1">
                <p className="text-muted-foreground text-xs">{formatAddress(address)}</p>
                <CopyButton text={address} size={12} />
              </div>
            </div>
          </div>

          <div className="h-4 w-px bg-white/[0.03]" />

          <FavoritesButton
            size={16}
            variant="muted"
            traderAddress={address}
            name={favoriteUser?.name}
            type={TraderType.SPOT}
          />

          <Tooltip>
            <TooltipTrigger asChild>
              <button onClick={() => copyClipboard(window.location.href)}>
                <Share2 size={16} className="stroke-muted-foreground group-hover:stroke-text" />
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
                  <Edit size={16} className="group-hover:stroke-text stroke-white/30" />
                </button>
              </TooltipTrigger>

              <TooltipContent>
                <p>Edit</p>
              </TooltipContent>
            </Tooltip>
          </FeatureEnabled>

          <TraderOptions />
        </div>

        <FeatureEnabled featureFlag="QA_TESTING">
          <CopyTradeSheet data={spotAddressStatsQuery.data}>
            <button className="rounded-md border border-[#7C95F0] bg-[#7C95F0]/5 px-2 py-[5px] text-[#7C95F0] hover:bg-[#7C95F0]/10">
              COPY TRADER
            </button>
          </CopyTradeSheet>
        </FeatureEnabled>
      </div>
    )
  }

  return (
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
                {spotAddressStatsQuery.isLoading ? (
                  <Skeleton className="flex size-6" />
                ) : (
                  getSpotTag(spotAddressStatsQuery.data?.avg_order ?? 0)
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
        <CopyTradeSheet data={spotAddressStatsQuery.data}>
          <button className="rounded-md border border-[#7C95F0] bg-[#7C95F0]/5 px-2 py-[5px] text-[#7C95F0] hover:bg-[#7C95F0]/10">
            Copy Trader
          </button>
        </CopyTradeSheet>
      </FeatureEnabled>
    </div>
  )
}

export default SpotTraderHeader
