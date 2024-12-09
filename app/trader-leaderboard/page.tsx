"use client"

import React, { useMemo, useState } from "react"

import useTraderRankQuery, { TraderRank } from "../traders/[traderAddress]/hooks/useTraderRankQuery"

import TraderRanksTable from "../traders/[traderAddress]/_components/TraderRanksTable"
import { UnderlineTab } from "~/components/ui"

import { ProtocolKeys } from "~/constants/protocols"
import { useAccountStore } from "~/stores"
import { statsKeysLabelMap, TierStatsKeys } from "~/types"

const tabs = ["pnl", "roi", "win_rate"] as const
type Tab = (typeof tabs)[number]

const TraderLeaderboard = () => {
  const [activeTab, setActiveTab] = useState<Tab>("pnl")

  const address = useAccountStore((s) => s.wallet?.address)

  const traderRankQuery = useTraderRankQuery(address || "", ProtocolKeys.GMX, 10)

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
      return selectedData.slice(0, 10)
    }
  }, [activeTab, address, traderRankQuery])

  return (
    <div>
      <UnderlineTab
        role="perps_rank_tab"
        color="bg-primary"
        activeTab={activeTab}
        onChange={setActiveTab}
        tabs={tabs.map((tab) => ({
          value: tab,
          label: statsKeysLabelMap[tab as TierStatsKeys] ?? tab,
        }))}
      />

      <TraderRanksTable tableData={data} isLoading={traderRankQuery.isLoading} />
    </div>
  )
}

export default TraderLeaderboard
