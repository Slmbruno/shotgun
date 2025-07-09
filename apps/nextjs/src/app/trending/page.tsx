"use client"

import React, { useState } from "react"
import { ChevronDown, Settings2 } from "lucide-react"

import TradeBar from "./_components/TradeBar"
import TrendingTokensTable from "./_components/TrendingTokensTable"
import { FeatureEnabled } from "~/components/FeatureEnabled"
import { Button, TabSwitch } from "~/components/ui"
import WalletsDropdown from "~/components/WalletsDropdown"

import { TrendingTokenTimeframe } from "@shotgun/types/trending"
import { TPageKey } from "@shotgun/zustand/useSettingsStore"

const TokenDiscoveryPage = () => {
  const [tier, setTier] = useState<TrendingTokenTimeframe>("1h")

  return (
    <div className="mx-auto flex size-full flex-col p-6">
      <div className="mb-4 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <h1 className="text-xl font-bold">Trending Tokens</h1>
        </div>

        <div className="flex items-center gap-4">
          <TabSwitch
            activeTab={tier}
            className="w-fit"
            onChange={setTier}
            tabs={[
              { label: "30m", value: "30m" },
              { label: "1h", value: "1h" },
              { label: "6h", value: "6h" },
              { label: "24h", value: "24h" },
            ]}
          />

          <FeatureEnabled featureFlag="DEV_ENV">
            <Button variant="outline" className="gap-2 text-red-500">
              <Settings2 size={16} />
              Filter
              <ChevronDown size={16} />
            </Button>
          </FeatureEnabled>

          <WalletsDropdown trading />

          <TradeBar amountPresetKey={TPageKey.TRENDING} settings />
        </div>
      </div>

      <TrendingTokensTable tier={tier} />
    </div>
  )
}

export default TokenDiscoveryPage
