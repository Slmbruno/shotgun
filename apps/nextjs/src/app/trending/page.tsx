"use client"

import React from "react"
import { Zap } from "lucide-react"

import TokensTable from "./_components/TokensTable"
import { Button, TabSwitch } from "~/components/ui"

const TokenDiscoveryPage = () => {
  return (
    <div className="p-6">
      <div className="mb-4 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <h1 className="text-xl font-bold">Trending</h1>
          <TabSwitch
            activeTab="1"
            className="w-fit"
            onChange={() => {}}
            tabs={[
              { label: "1m", value: "1" },
              { label: "5m", value: "5" },
              { label: "1h", value: "13" },
              { label: "6h", value: "6" },
              { label: "24h", value: "24" },
            ]}
          />
        </div>

        <Button variant="outline" className="flex items-center gap-1">
          <Zap size={16} className="fill-yellow-400 stroke-yellow-400" />
          Quick Buy
        </Button>
      </div>

      <TokensTable />
    </div>
  )
}

export default TokenDiscoveryPage
