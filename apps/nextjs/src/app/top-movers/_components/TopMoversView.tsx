"use client"

import React, { useState } from "react"

import TopMover from "~/app/top-movers/_components/TopMover"

import { MarketCapTier } from "@shotgun/types/top-movers"
import { cn } from "@shotgun/utils"
import { TPageKey } from "@shotgun/zustand/useSettingsStore"

import { useIsDesktop } from "~/context/ScreenWidthProvider"

interface TopMoversViewProps {
  className?: string
}

export function getTooltipText(marketCap: string) {
  return `Tokens ${marketCap} market cap are ranked according to Shotgun's algorithm to improve your chances of buying the next moonshots.`
}

const TopMoversView = ({ className }: TopMoversViewProps) => {
  const [topMoversMobileView, setTopMoversMobileView] = useState<MarketCapTier>(MarketCapTier.SMALL)

  const isDesktop = useIsDesktop()

  return (
    <div className={cn("flex min-h-0 flex-1 flex-col", className)}>
      <div className="flex min-h-0 flex-1 gap-5">
        {(isDesktop || topMoversMobileView === MarketCapTier.SMALL) && (
          <TopMover
            title="Small Cap <$50k"
            titleTooltip={getTooltipText("below $50k")}
            pageKey={TPageKey.TOP_MOVER_SMALL}
            tier={MarketCapTier.SMALL}
          />
        )}

        {(isDesktop || topMoversMobileView === MarketCapTier.MEDIUM) && (
          <TopMover
            title="Medium Cap $50k-$500k"
            titleTooltip={getTooltipText("between $50k and $500k")}
            pageKey={TPageKey.TOP_MOVER_MEDIUM}
            tier={MarketCapTier.MEDIUM}
          />
        )}

        {(isDesktop || topMoversMobileView === MarketCapTier.LARGE) && (
          <TopMover
            title="Large Cap >$500k"
            titleTooltip={getTooltipText("above $500k")}
            pageKey={TPageKey.TOP_MOVER_LARGE}
            tier={MarketCapTier.LARGE}
          />
        )}
      </div>

      <div className="flex justify-between lg:hidden">
        <button
          className={cn(
            "inline-flex h-12 flex-1 items-center justify-center gap-x-2",
            topMoversMobileView === MarketCapTier.SMALL && "text-primary"
          )}
          onClick={() => setTopMoversMobileView(MarketCapTier.SMALL)}
        >
          Small
        </button>

        <button
          className={cn(
            "inline-flex h-12 flex-1 items-center justify-center gap-x-2",
            topMoversMobileView === MarketCapTier.MEDIUM && "text-primary"
          )}
          onClick={() => setTopMoversMobileView(MarketCapTier.MEDIUM)}
        >
          Medium
        </button>

        <button
          className={cn(
            "inline-flex h-12 flex-1 items-center justify-center gap-x-2",
            topMoversMobileView === MarketCapTier.LARGE && "text-primary"
          )}
          onClick={() => setTopMoversMobileView(MarketCapTier.LARGE)}
        >
          Large
        </button>
      </div>
    </div>
  )
}

export default TopMoversView
