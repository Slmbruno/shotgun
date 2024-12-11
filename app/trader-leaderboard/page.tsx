"use client"

import React, { useMemo, useState } from "react"

import useTraderRankQuery, { TraderRank } from "../traders/[traderAddress]/hooks/useTraderRankQuery"

import TraderRanksTable from "../traders/[traderAddress]/_components/TraderRanksTable"
import { TabSwitch } from "~/components/ui"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "~/components/ui/Select"

import { ProtocolKeys } from "~/constants/protocols"
import { useAccountStore } from "~/stores"
import { statsKeysLabelMap, TierStatsKeys } from "~/types"

const tabs = ["pnl", "roi", "win_rate"] as const
export type LeaderboardTab = (typeof tabs)[number]

const TraderLeaderboard = () => {
  const [activeTab, setActiveTab] = useState<LeaderboardTab>("roi")

  const address = useAccountStore((s) => s.wallet?.address)

  const traderRankQuery = useTraderRankQuery(address || "", ProtocolKeys.GMX, 20)

  const data = useMemo(() => {
    let selectedData: TraderRank[] = []

    if (activeTab === "pnl") {
      selectedData = traderRankQuery.data?.pnl || []
    } else if (activeTab === "roi") {
      selectedData = traderRankQuery.data?.roi || []
    } else if (activeTab === "win_rate") {
      selectedData = traderRankQuery.data?.win_rate || []
    }

    const top10Data = selectedData.slice(1)

    if (top10Data.some((entry) => entry.wallet_address === address)) {
      return top10Data
    } else {
      return selectedData.slice(0, 20)
    }
  }, [activeTab, address, traderRankQuery])

  return (
    <div className="p-6">
      <div className="flex gap-6 py-4">
        <h2 className="text-2xl text-green-500">Top Gainers</h2>

        <TabSwitch
          activeTab={activeTab}
          className="mx-auto w-64"
          onChange={(val) => setActiveTab(val)}
          tabs={tabs.map((e) => ({ label: statsKeysLabelMap[e as TierStatsKeys] ?? e, value: e }))}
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
