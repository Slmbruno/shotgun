"use client"

import React, { useMemo } from "react"
import { useParams, useRouter } from "next/navigation"
import { ArrowLeft, Share2 } from "lucide-react"

import usePerpTraderParams from "../_hooks/usePerpTraderParams"
import { useGetAllFavoritesQuery } from "@shotgun/hooks/favorites"
import { useTierStatsQuery } from "@shotgun/hooks/perps"

import TraderHeader from "~/app/(traders)/_components/TraderHeader"
import TraderOptions from "~/app/(traders)/_components/TraderOptions"
import { FavoritesButton } from "~/app/(traders)/favorites/_components"
import ProtocolToggle from "~/app/(traders)/favorites/_components/ProtocolToggle"
import { FeatureEnabled } from "~/components/FeatureEnabled"
import { Separator } from "~/components/ui"
import { Tooltip, TooltipContent, TooltipTrigger } from "~/components/ui/Tooltip"

import { Tier, TraderType } from "@shotgun/types"
import { ProtocolKeys } from "@shotgun/types/protocols"

import { apiBaseUrl, perpsApiBaseUrl } from "~/constants"
import { envEnabledProtocols } from "~/constants/protocols"
import { useIsDesktop } from "~/context/ScreenWidthProvider"
import { copyClipboard } from "~/utils"
import CopyTradeSheet from "./CopyTradeSheet"

const PerpTraderHeader = () => {
  const { address } = useParams<{ address: string }>()

  const [{ protocol }] = usePerpTraderParams()

  const router = useRouter()
  const isDesktop = useIsDesktop()
  const favoritesQuery = useGetAllFavoritesQuery(apiBaseUrl, { type: TraderType.PERPS })

  const perpsAllTimeStatsQuery = useTierStatsQuery(
    perpsApiBaseUrl,
    {
      address,
      protocol: null,
      tier: Tier.ALL_TIME,
    },
    { enabled: protocol !== ProtocolKeys.HYPERLIQUID }
  )

  const availableProtocols = useMemo(
    () =>
      protocol === ProtocolKeys.HYPERLIQUID
        ? [ProtocolKeys.HYPERLIQUID]
        : envEnabledProtocols.filter((entry) =>
            perpsAllTimeStatsQuery.data?.protocols.includes(entry)
          ),
    [perpsAllTimeStatsQuery.data?.protocols, protocol]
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

          <TraderHeader
            address={address}
            favoriteUser={favoriteUser}
            statsQuery={perpsAllTimeStatsQuery}
            favoritesQuery={favoritesQuery}
          />

          <Separator className="h-4" orientation="vertical" />

          <FavoritesButton
            size={16}
            traderAddress={address}
            name={favoriteUser?.name}
            type={TraderType.PERPS}
            tableType="perps"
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
    <div className="flex flex-col gap-3 px-3">
      <div className="flex justify-between">
        <div className="flex items-center gap-2">
          <TraderHeader
            address={address}
            favoriteUser={favoriteUser}
            statsQuery={perpsAllTimeStatsQuery}
            favoritesQuery={favoritesQuery}
          />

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

      <ProtocolToggle availableProtocols={availableProtocols} />
    </div>
  )
}

export default PerpTraderHeader
