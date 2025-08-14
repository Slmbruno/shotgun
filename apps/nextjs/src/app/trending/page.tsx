"use client"

import React, { useState } from "react"

import TradeBar from "./_components/TradeBar"
import TrendingTokensTable from "./_components/TrendingTokensTable"
import { TabSwitch } from "~/components/ui"
import WalletsDropdown from "~/components/WalletsDropdown"

import { TrendingTokenTimeframe } from "@shotgun/types/trending"
import { TPageKey } from "@shotgun/zustand/useSettingsStore"

import { useIsDesktop } from "~/context/ScreenWidthProvider"

const TokenDiscoveryPage = () => {
  const [tier, setTier] = useState<TrendingTokenTimeframe>("1h")

  const isDesktop = useIsDesktop()
  return (
    <div className="mx-auto flex size-full flex-col p-2 lg:p-6">
      <div className="mb-4 flex items-center justify-between">
        <div className="hidden items-center gap-4 lg:flex">
          <h1 className="text-xl font-bold whitespace-nowrap">Trending Tokens</h1>
        </div>

        <div className="flex w-full items-center justify-between gap-4 lg:justify-end">
          <TabSwitch
            activeTab={tier}
            size={isDesktop ? "md" : "sm"}
            className="w-fit"
            onChange={setTier}
            tabs={[
              { label: "30m", value: "30m" },
              { label: "1h", value: "1h" },
              { label: "6h", value: "6h" },
              { label: "24h", value: "24h" },
            ]}
          />

          {isDesktop && <WalletsDropdown trading />}

          <TradeBar amountPresetKey={TPageKey.TRENDING} settings />
        </div>
      </div>

      <TrendingTokensTable tier={tier} />
    </div>
  )
}

export default TokenDiscoveryPage
