"use client"

import React, { useMemo } from "react"
import { useParams, usePathname, useRouter } from "next/navigation"
import { ArrowLeft, Edit, Share2 } from "lucide-react"

import { useGetAllFavoritesQuery } from "@shotgun/hooks/favorites"
import { useSpotPortfolioQuery } from "@shotgun/hooks/portfolio"

import useWalletDataClient from "~/app/trade/spot/_components/useWalletData"
import TraderHeader from "~/app/traders/_components/TraderHeader"
import TraderOptions from "~/app/traders/_components/TraderOptions"
import { FavoritesButton } from "~/app/traders/favorites/_components"
import TradeBar from "~/app/trending/_components/TradeBar"
import { FeatureEnabled } from "~/components/FeatureEnabled"
import { Separator } from "~/components/ui"
import { Tooltip, TooltipContent, TooltipTrigger } from "~/components/ui/Tooltip"

import { TraderType } from "@shotgun/types"
import { SpotProtocolKeys } from "@shotgun/types/protocols"
import { TPageKey } from "@shotgun/zustand/useSettingsStore"

import { apiBaseUrl, solanaApiBaseUrl } from "~/constants"
import { useIsDesktop } from "~/context/ScreenWidthProvider"
import { copyClipboard } from "~/utils"

const SpotTraderHeader = () => {
  const { address } = useParams<{ address: string }>()

  const router = useRouter()
  const pathname = usePathname()
  const isDesktop = useIsDesktop()

  const { spotWallets } = useWalletDataClient()

  const statsQuery = useSpotPortfolioQuery(
    solanaApiBaseUrl,
    address,
    spotWallets?.some((w) => w.address === address) ?? false
  )
  const favoritesQuery = useGetAllFavoritesQuery(apiBaseUrl, { type: TraderType.SPOT })

  const favoriteUser = useMemo(
    () => favoritesQuery.data?.find((t) => t.wallet === address),
    [address, favoritesQuery.data]
  )

  const showTradeBar =
    !pathname.includes("portfolio") && spotWallets?.every((wallet) => wallet.address !== address)

  if (isDesktop) {
    return (
      <div className="mb-4 flex items-center justify-between">
        <div className="flex items-center gap-3 truncate">
          <button
            onClick={() => router.back()}
            className="text-foreground-tertiary hover:text-foreground flex cursor-pointer items-center gap-3"
          >
            <ArrowLeft className="size-5" />
          </button>

          <TraderHeader
            address={address}
            favoriteUser={favoriteUser}
            favoritesQuery={favoritesQuery}
            volume={statsQuery.data?.summary.total_invested ?? 0}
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
                <Share2 size={16} className="stroke-foreground-tertiary group-hover:stroke-text" />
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

          {/* <TraderOptions /> */}
        </div>

        {/* <FeatureEnabled featureFlag="QA_TESTING">
          <CopyTradeSheet data={spotAddressStatsQuery.data}>
            <button className="rounded-md border border-[#7C95F0] bg-[#7C95F0]/5 px-2 py-[5px] text-[#7C95F0] hover:bg-[#7C95F0]/10">
              COPY TRADER
            </button>
          </CopyTradeSheet>
        </FeatureEnabled> */}
      </div>
    )
  }

  return (
    <div className="flex justify-between px-3">
      <div className="flex items-center">
        <TraderHeader
          address={address}
          favoriteUser={favoriteUser}
          volume={statsQuery.data?.summary.total_invested ?? 0}
          favoritesQuery={favoritesQuery}
        />

        <TraderOptions />
      </div>
      {showTradeBar && <TradeBar amountPresetKey={TPageKey.SPOT_ADDRESS} />}

      {/* 
      <FeatureEnabled featureFlag="QA_TESTING">
        <CopyTradeSheet data={spotAddressStatsQuery.data}>
          <button className="rounded-md border border-[#7C95F0] bg-[#7C95F0]/5 px-2 py-[5px] text-[#7C95F0] hover:bg-[#7C95F0]/10">
            Copy Trader
          </button>
        </CopyTradeSheet>
      </FeatureEnabled> */}
    </div>
  )
}

export default SpotTraderHeader
