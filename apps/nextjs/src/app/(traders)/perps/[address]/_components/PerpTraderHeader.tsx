"use client"

import React, { useMemo } from "react"
import { useParams, useRouter } from "next/navigation"
import { ArrowLeft, Share2 } from "lucide-react"

import { useGetAllFavoritesQuery, useUpdateFavoriteMutation } from "@shotgun/hooks/favorites"
import { useTierStatsQuery } from "@shotgun/hooks/perps"

import UserAvatar from "../../_components/UserAvatar"
import TraderOptions from "~/app/(traders)/_components/TraderOptions"
import { FavoritesButton } from "~/app/(traders)/favorites/_components"
import ProtocolToggle from "~/app/(traders)/favorites/_components/ProtocolToggle"
import { FeatureEnabled } from "~/components/FeatureEnabled"
import Identicon from "~/components/Identicon"
import { Separator, Skeleton } from "~/components/ui"
import CopyButton from "~/components/ui/CopyButton"
import InlineEditableText from "~/components/ui/InlineEditableText"
import { Tooltip, TooltipContent, TooltipTrigger } from "~/components/ui/Tooltip"

import { Tier, TraderType } from "@shotgun/types"
import { getPerpsTag } from "@shotgun/utils"
import { formatAddress } from "@shotgun/utils/format"

import { apiBaseUrl, perpsApiBaseUrl } from "~/constants"
import { envEnabledProtocols } from "~/constants/protocols"
import { useIsDesktop } from "~/context/ScreenWidthProvider"
import { copyClipboard } from "~/utils"
import CopyTradeSheet from "./CopyTradeSheet"

const PerpTraderHeader = () => {
  const { address } = useParams<{ address: string }>()

  const router = useRouter()
  const isDesktop = useIsDesktop()

  const { mutate: updateFavorite } = useUpdateFavoriteMutation(apiBaseUrl)
  const favoritesQuery = useGetAllFavoritesQuery(apiBaseUrl, { type: TraderType.PERPS })

  const perpsAllTimeStatsQuery = useTierStatsQuery(perpsApiBaseUrl, {
    address,
    protocol: null,
    tier: Tier.ALL_TIME,
  })

  const availableProtocols = useMemo(
    () =>
      envEnabledProtocols.filter((entry) => perpsAllTimeStatsQuery.data?.protocols.includes(entry)),
    [perpsAllTimeStatsQuery.data?.protocols]
  )

  const favoriteUser = useMemo(
    () => favoritesQuery.data?.find((t) => t.wallet === address),
    [address, favoritesQuery.data]
  )

  if (isDesktop)
    return (
      <div className="mb-4 flex items-center justify-between">
        <div className="flex items-center gap-3 truncate">
          <button
            // href="/perps"
            onClick={() => router.back()}
            className="text-muted-foreground hover:text-foreground flex cursor-pointer items-center gap-3"
          >
            <ArrowLeft className="size-5" />
          </button>

          <div className="flex items-center gap-2">
            {perpsAllTimeStatsQuery.isLoading ? (
              <Skeleton className="flex size-8 rounded-full" />
            ) : (
              <UserAvatar
                size={32}
                address={address}
                volume={perpsAllTimeStatsQuery.data?.avg_volume ?? 0} // TODO: remove this
                hasOpenTrade={perpsAllTimeStatsQuery.data?.has_open_trade ?? false}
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

          <Separator className="h-4" orientation="vertical" />

          <FavoritesButton
            size={16}
            variant="muted"
            traderAddress={address}
            name={favoriteUser?.name}
            type={TraderType.PERPS}
          />

          <Tooltip>
            <TooltipTrigger asChild>
              <button onClick={() => copyClipboard(window.location.href)} className="p-1">
                <Share2 size={16} className="stroke-muted-foreground group-hover:stroke-text" />
              </button>
            </TooltipTrigger>

            <TooltipContent>
              <p>Share</p>
            </TooltipContent>
          </Tooltip>

          <TraderOptions />

          <Separator className="h-4" orientation="vertical" />

          <ProtocolToggle availableProtocols={availableProtocols} />
        </div>

        <FeatureEnabled featureFlag="QA_TESTING">
          <CopyTradeSheet data={perpsAllTimeStatsQuery.data}>
            <button className="rounded-md border border-[#7C95F0] bg-[#7C95F0]/5 px-2 py-[5px] text-[#7C95F0] hover:bg-[#7C95F0]/10">
              Copy Trader
            </button>
          </CopyTradeSheet>
        </FeatureEnabled>
      </div>
    )

  return (
    <div className="flex justify-between px-3 py-4">
      <div className="flex items-center">
        <div className="flex items-center gap-2">
          <Identicon string={address} size={32} />

          <div className="flex flex-col truncate">
            <div className="flex items-center gap-1">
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

              <div className="grid size-6 place-content-center rounded-full">
                {perpsAllTimeStatsQuery.isLoading ? (
                  <Skeleton className="flex size-6" />
                ) : (
                  getPerpsTag(perpsAllTimeStatsQuery.data?.avg_volume ?? 0)
                )}
              </div>
            </div>

            <div className="flex items-center gap-1">
              <p className="text-muted-foreground text-xs">{formatAddress(address)}</p>
              <CopyButton text={address} size={12} />
            </div>
          </div>
        </div>

        <TraderOptions />
      </div>

      <FeatureEnabled featureFlag="QA_TESTING">
        <CopyTradeSheet data={perpsAllTimeStatsQuery.data}>
          <button className="rounded-md border border-[#7C95F0] bg-[#7C95F0]/5 px-2 py-[5px] text-[#7C95F0] hover:bg-[#7C95F0]/10">
            Copy Trader
          </button>
        </CopyTradeSheet>
      </FeatureEnabled>
    </div>
  )
}

export default PerpTraderHeader
