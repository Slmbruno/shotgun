"use client"

import React, { useMemo, useState } from "react"

import useTraderRankQuery, { TraderRank } from "./_hooks/useTraderRankQuery"

import TraderRanksTable from "../../(traders)/perps/[address]/[protocol]/_components/TraderRanksTable"
import { TabSwitch } from "~/components/ui"

import { statsKeysLabelMap, TierStatsKeys } from "@shotgun/types"
import { PerpsProtocolKeys } from "@shotgun/types/protocols"
import { useAccountStore } from "@shotgun/zustand"

const tabs = ["pnl", "roi", "win_rate"] as const
export type LeaderboardTab = (typeof tabs)[number]

const TraderLeaderboard = () => {
  const [activeTab, setActiveTab] = useState<LeaderboardTab>("roi")

  const activeWallets = useAccountStore((s) => s.activeWallets)

  const traderRankQuery = useTraderRankQuery(PerpsProtocolKeys.GMX, 20)

  const data = useMemo(() => {
    let selectedData: TraderRank[] = []

    if (activeTab === "pnl") {
      selectedData = traderRankQuery.data?.pnl ?? []
    } else if (activeTab === "roi") {
      selectedData = traderRankQuery.data?.roi ?? []
    } else {
      selectedData = traderRankQuery.data?.win_rate ?? []
    }

    const top10Data = selectedData.slice(1)

    if (top10Data.some((entry) => activeWallets.includes(entry.wallet_address))) {
      return top10Data
    } else {
      return selectedData.slice(0, 20)
    }
  }, [activeTab, activeWallets, traderRankQuery])

  return (
    <div className="p-6">
      <div className="flex gap-6 py-4">
        <h2 className="text-2xl text-green-500">Top Gainers</h2>

        <TabSwitch
          activeTab={activeTab}
          className="mx-auto w-64"
          onChange={(val) => setActiveTab(val)}
          tabs={tabs.map((e) => ({ label: statsKeysLabelMap[e as TierStatsKeys], value: e }))}
        />

        <h2 className="text-2xl text-red-500">Top Losers</h2>
      </div>
      <div className="flex gap-6">
        <TraderRanksTable tableData={data} isLoading={traderRankQuery.isLoading} tab={activeTab} />
        <TraderRanksTable tableData={data} isLoading={traderRankQuery.isLoading} tab={activeTab} />
      </div>
    </div>
  )
}

export default TraderLeaderboard
