"use client"

import React, { useState } from "react"

import TopMover from "~/app/top-movers/_components/TopMover"
import MainTab from "~/components/MainTab"

import { MarketCapTier } from "@shotgun/types/top-movers"
import { TPageKey } from "@shotgun/zustand/useSettingsStore"

import { useIsDesktop } from "~/context/ScreenWidthProvider"

export function getTooltipText(marketCap: string) {
  return `Tokens ${marketCap} market cap are ranked according to Shotgun's algorithm to improve your chances of buying the next moonshots.`
}

const TopMoversView = () => {
  const [topMoversMobileView, setTopMoversMobileView] = useState<MarketCapTier>(MarketCapTier.SMALL)

  const isDesktop = useIsDesktop()

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <MainTab
        role="top-movers-mobile-tab"
        className="lg:hidden"
        tabs={[
          { value: MarketCapTier.SMALL, label: "Small Cap" },
          { value: MarketCapTier.MEDIUM, label: "Medium Cap" },
          { value: MarketCapTier.LARGE, label: "Large Cap" },
        ]}
        activeTab={topMoversMobileView}
        onChange={setTopMoversMobileView}
      />

      <div className="flex min-h-0 flex-1 gap-5 p-2 lg:p-0">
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
    </div>
  )
}

export default TopMoversView
