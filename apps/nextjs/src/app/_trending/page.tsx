"use client"

import React, { useState } from "react"
import { Eye, EyeOff } from "lucide-react"

import BlacklistDialog from "../trenches/_components/BlacklistDialog"
import TradeBar from "./_components/TradeBar"
import TrendingTokensTable from "./_components/TrendingTokensTable"
import { Button, TabSwitch } from "~/components/ui"
import { Tooltip, TooltipContent, TooltipTrigger } from "~/components/ui/Tooltip"
import WalletsDropdown from "~/components/WalletsDropdown"

import { TrendingTokenTimeframe } from "@shotgun/types/trending"
import { useBlacklistStore } from "@shotgun/zustand"
import { TPageKey } from "@shotgun/zustand/useSettingsStore"

import { useIsDesktop } from "~/context/ScreenWidthProvider"

const TokenDiscoveryPage = () => {
  const [tier, setTier] = useState<TrendingTokenTimeframe>("1h")

  const isDesktop = useIsDesktop()

  const showHidden = useBlacklistStore((s) => s.showHidden)
  const toggleShowHidden = useBlacklistStore((s) => s.actions.toggleShowHidden)

  return (
    <div className="mx-auto flex min-w-0 flex-1 flex-col p-2 lg:p-6">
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

          <BlacklistDialog />

          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                onClick={toggleShowHidden}
                variant="ghost"
                size="icon"
                className="text-foreground-tertiary hover:text-foreground-secondary"
              >
                {showHidden ? <Eye /> : <EyeOff />}
              </Button>
            </TooltipTrigger>
            <TooltipContent>
              <p>{showHidden ? "Hide Hidden" : "Show Hidden"}</p>
            </TooltipContent>
          </Tooltip>

          {isDesktop && <WalletsDropdown trading />}

          <TradeBar amountPresetKey={TPageKey.TRENDING} settings />
        </div>
      </div>

      <TrendingTokensTable tier={tier} />
    </div>
  )
}

export default TokenDiscoveryPage
