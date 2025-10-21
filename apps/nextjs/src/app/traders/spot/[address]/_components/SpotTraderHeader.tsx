"use client"

import React from "react"
import Link from "next/link"
import { useParams, useRouter } from "next/navigation"
import { ArrowLeft, Share2 } from "lucide-react"
import XIcon from "public/socials/XIcon"

import { useKolsDataQuery } from "@shotgun/hooks"
import { useSpotPortfolioQuery } from "@shotgun/hooks/portfolio"

import useWalletDataClient from "~/app/trade/spot/_components/useWalletData"
import TraderHeader from "~/app/traders/_components/TraderHeader"
import TraderOptions from "~/app/traders/_components/TraderOptions"
import { FavoritesButton } from "~/app/traders/favorites/_components"
import { Button, Separator } from "~/components/ui"
import { Tooltip, TooltipContent, TooltipTrigger } from "~/components/ui/Tooltip"

import { TraderType } from "@shotgun/types"
import { SpotProtocolKeys } from "@shotgun/types/protocols"

import { apiBaseUrl, solanaApiBaseUrl } from "~/constants"
import { useIsDesktop } from "~/context/ScreenWidthProvider"
import { copyClipboard } from "~/utils"

const SpotTraderHeader = () => {
  const { address } = useParams<{ address: string }>()

  const router = useRouter()
  const isDesktop = useIsDesktop()

  const { spotWallets } = useWalletDataClient()

  const statsQuery = useSpotPortfolioQuery(
    solanaApiBaseUrl,
    address,
    spotWallets.some((w) => w.address === address)
  )

  const { kols } = useKolsDataQuery(apiBaseUrl)

  const kol = kols[address]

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
            type={TraderType.SPOT}
            protocol={SpotProtocolKeys.SOLANA}
            volume={statsQuery.data?.summary.total_invested ?? 0}
          />

          <Separator orientation="vertical" className="h-4" />

          <FavoritesButton
            size={16}
            tableType="spot"
            traderAddress={address}
            type={TraderType.SPOT}
            protocol={SpotProtocolKeys.SOLANA}
          />

          {kol && (
            <a href={`https://x.com/${kol.twitter}`} target="_blank" rel="noopener noreferrer">
              <XIcon className="fill-foreground-tertiary hover:fill-foreground size-4 rounded-full" />
            </a>
          )}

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
    <div className="flex justify-between border-b p-3">
      <div className="flex items-center">
        <Button variant="ghost" size="icon" asChild>
          <Link href="/traders">
            <ArrowLeft className="stroke-foreground-tertiary size-4" />
          </Link>
        </Button>

        <TraderHeader
          address={address}
          protocol={SpotProtocolKeys.SOLANA}
          type={TraderType.SPOT}
          volume={statsQuery.data?.summary.total_invested ?? 0}
        />

        <TraderOptions />
      </div>

      <div className="flex items-center">
        <div className="grid size-8 place-content-center">
          <FavoritesButton
            size={16}
            tableType="spot"
            traderAddress={address}
            type={TraderType.SPOT}
            protocol={SpotProtocolKeys.SOLANA}
          />
        </div>

        {kol && (
          <a
            href={`https://x.com/${kol.twitter}`}
            target="_blank"
            rel="noopener noreferrer"
            className="grid size-8 place-content-center"
          >
            <XIcon className="fill-foreground-tertiary hover:fill-foreground size-4 rounded-full" />
          </a>
        )}

        <Tooltip>
          <TooltipTrigger asChild>
            <Button variant="ghost" size="icon" onClick={() => copyClipboard(window.location.href)}>
              <Share2 size={16} className="stroke-foreground-tertiary group-hover:stroke-text" />
            </Button>
          </TooltipTrigger>

          <TooltipContent>
            <p>Share</p>
          </TooltipContent>
        </Tooltip>
      </div>
    </div>
  )
}

export default SpotTraderHeader
