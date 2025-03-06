"use client"

import React, { useMemo } from "react"
import { useParams, useRouter } from "next/navigation"
import { ArrowLeft, Share2 } from "lucide-react"

import { useGetAllFavoritesQuery, useUpdateFavoriteMutation } from "@shotgun/hooks/favorites"
import { useTierStatsQuery } from "@shotgun/hooks/perps"

import TraderOptions from "~/app/(traders)/_components/TraderOptions"
import { FavoritesButton } from "~/app/(traders)/favorites/_components"
import ProtocolToggle from "~/app/(traders)/favorites/_components/ProtocolToggle"
import { FeatureEnabled } from "~/components/FeatureEnabled"
import Identicon from "~/components/Identicon"
import { Skeleton } from "~/components/ui"
import CopyButton from "~/components/ui/CopyButton"
import InlineEditableText from "~/components/ui/InlineEditableText"
import { Tooltip, TooltipContent, TooltipTrigger } from "~/components/ui/Tooltip"

import { Tier, TraderType } from "@shotgun/types"
import { getPerpsTag, getSpotTag } from "@shotgun/utils"
import { formatAddress } from "@shotgun/utils/format"

import { apiBaseUrl, shotgunApiBaseUrl } from "~/constants"
import { useIsDesktop } from "~/context/ScreenWidthProvider"
import { copyClipboard } from "~/utils"
import CopyTradeSheet from "./CopyTradeSheet"

const PerpTraderHeader = () => {
  const { address } = useParams<{ address: string }>()

  const router = useRouter()
  const isDesktop = useIsDesktop()

  const { mutate: updateFavorite } = useUpdateFavoriteMutation(shotgunApiBaseUrl)
  const favoritesQuery = useGetAllFavoritesQuery(shotgunApiBaseUrl, { type: TraderType.PERPS })

  const perpsStatsQuery = useTierStatsQuery(apiBaseUrl, {
    address,
    protocol: null,
    tier: Tier.ALL_TIME,
  })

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

          {perpsStatsQuery.isLoading ? (
            <Skeleton className="flex size-4 rounded-full" />
          ) : (
            getSpotTag(perpsStatsQuery.data?.avg_volume ?? 0)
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

          <TraderOptions />

          <div className="h-4 w-px bg-border-secondary" />

          <ProtocolToggle />
        </div>

        <FeatureEnabled featureFlag="QA_TESTING">
          <CopyTradeSheet data={perpsStatsQuery.data}>
            <button className="rounded-md border border-[#7C95F0] bg-[#7C95F0]/5 px-2 py-[5px] text-[#7C95F0] hover:bg-[#7C95F0]/10">
              Copy Trader
            </button>
          </CopyTradeSheet>
        </FeatureEnabled>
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
                  {perpsStatsQuery.isLoading ? (
                    <Skeleton className="flex size-6" />
                  ) : (
                    getPerpsTag(perpsStatsQuery.data?.avg_volume ?? 0)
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
          <CopyTradeSheet data={perpsStatsQuery.data}>
            <button className="rounded-md border border-[#7C95F0] bg-[#7C95F0]/5 px-2 py-[5px] text-[#7C95F0] hover:bg-[#7C95F0]/10">
              Copy Trader
            </button>
          </CopyTradeSheet>
        </FeatureEnabled>
      </div>

      {/* <div className="px-3 py-1">
        <TabSwitch
          activeTab={availableProtocols[0] ?? ""} // todo
          onChange={() => {}}
          tabs={availableProtocols.map((entry) => ({ label: PROTOCOLS[entry].name, value: entry }))}
        />
      </div> */}
    </div>
  )
}

export default PerpTraderHeader
