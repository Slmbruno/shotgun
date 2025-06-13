"use client"

import React, { useState } from "react"
import Image from "next/image"
import { Settings, Zap } from "lucide-react"

import TokensTable from "./_components/TokensTable"
import { Button, Separator, TabSwitch } from "~/components/ui"

import { TrendingTokenTimeframe } from "@shotgun/types/trending"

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

          <Button variant="outline" className="text-destructive">
            Filter
          </Button>

          {/* <WalletsDropdown /> */}

          <Button variant="outline" className="text-destructive">
            <Zap size={16} className="stroke-muted-foreground fill-muted-foreground" />
            <p className="text-muted-foreground">0.0009</p>
            <Image src="/SOL.jpg" width={16} height={16} alt="SOL" />
            <Separator orientation="vertical" className="h-4" />
            <p>P1</p>
            <p>P2</p>
            <p>P3</p>
            <Separator orientation="vertical" className="h-4" />
            <Settings size={16} />
          </Button>
        </div>
      </div>

      <TokensTable tier={tier} />
    </div>
  )
}

export default TokenDiscoveryPage
