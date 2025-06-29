"use client"

import React from "react"
import { useParams, useRouter } from "next/navigation"
import { ArrowLeft, Edit, Share2 } from "lucide-react"

import useSpotAddressQueryState from "../_hooks/useSpotAddressQueryState"
import { useGetAllFavoritesQuery } from "@shotgun/hooks/favorites"
import { useSpotAddressStatsQuery } from "@shotgun/hooks/spot"

import TraderHeader from "~/app/(traders)/_components/TraderHeader"
import TraderOptions from "~/app/(traders)/_components/TraderOptions"
import { FavoritesButton } from "~/app/(traders)/favorites/_components"
import CopyTradeSheet from "~/app/(traders)/perps/[address]/[protocol]/_components/CopyTradeSheet"
import { FeatureEnabled } from "~/components/FeatureEnabled"
import { Separator } from "~/components/ui"
import { Tooltip, TooltipContent, TooltipTrigger } from "~/components/ui/Tooltip"

import { TraderType } from "@shotgun/types"
import { ChainKeys } from "@shotgun/types/chains"
import { SpotProtocolKeys } from "@shotgun/types/protocols"

import { apiBaseUrl, spotApiBaseUrl } from "~/constants"
import { useIsDesktop } from "~/context/ScreenWidthProvider"
import { copyClipboard } from "~/utils"

const SpotTraderHeader = () => {
  const [{ tier }] = useSpotAddressQueryState()

  const { address } = useParams<{ address: string }>()

  const router = useRouter()
  const isDesktop = useIsDesktop()

  const favoritesQuery = useGetAllFavoritesQuery(apiBaseUrl, { type: TraderType.SPOT })
  const spotAddressStatsQuery = useSpotAddressStatsQuery(spotApiBaseUrl, {
    address,
    tier,
    chain: ChainKeys.SOLANA,
  })

  const favoriteUser = React.useMemo(
    () => favoritesQuery.data?.find((t) => t.wallet === address),
    [address, favoritesQuery.data]
  )

  if (isDesktop) {
    return (
      <div className="mb-4 flex items-center justify-between">
        <div className="flex items-center gap-3 truncate">
          <button
            onClick={() => router.back()}
            className="text-muted-foreground hover:text-foreground flex cursor-pointer items-center gap-3"
          >
            <ArrowLeft className="size-5" />
          </button>

          <TraderHeader
            address={address}
            favoriteUser={favoriteUser}
            statsQuery={spotAddressStatsQuery}
            favoritesQuery={favoritesQuery}
            volumeField="avg_buy_amount"
          />

          <Separator orientation="vertical" className="h-4" />

          <FavoritesButton
            size={16}
            tableType="spot"
            traderAddress={address}
            name={favoriteUser?.name}
            type={TraderType.SPOT}
            protocol={SpotProtocolKeys.SOLANA}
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
    <div className="flex justify-between px-3">
      <div className="flex items-center">
        <TraderHeader
          address={address}
          favoriteUser={favoriteUser}
          statsQuery={spotAddressStatsQuery}
          favoritesQuery={favoritesQuery}
          volumeField="avg_buy_amount"
        />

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
