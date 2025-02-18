"use client"

import React, { useEffect, useMemo, useState } from "react"
import { useParams, usePathname } from "next/navigation"

import usePerpTraderParams from "../_hooks/usePerpTraderParams"
import { useTraderActivityFeedQuery } from "../../_hooks"
import { useTraderTradesQuery } from "@shotgun/hooks/perps"

import { ActivityFeed } from "../../_components"
import ActivityTable from "~/app/(traders)/_components/ActivityTable"
import HoldingsTable from "~/app/(traders)/my-wallet/[address]/_components/HoldingsTable"
import RecentPnLTable from "~/app/(traders)/my-wallet/[address]/_components/RecentPnLTable"
import Loader from "~/components/Loader"
import MainTab from "~/components/MainTab"

import { TradeStatus } from "@shotgun/types"

import { apiBaseUrl } from "~/constants"
import { env } from "~/env"
import OpenOrdersTable from "./OpenOrdersTable"
import OrdersHistoryTable from "./OrdersHistoryTable"

const PerpTraderTabs = () => {
  const [activeTab, setActiveTab] = useState<string | null>(null)

  const pathname = usePathname()
  const { address } = useParams<{ address: string }>()
  const [{ protocol }] = usePerpTraderParams()

  const tradesQuery = useTraderTradesQuery(apiBaseUrl, { address, protocol })
  const activityFeedQuery = useTraderActivityFeedQuery(address, 10, protocol)

  const tabs = useMemo(() => {
    const tabs = ["Open Orders", "Closed Orders"]

    if (pathname.includes("my-wallet")) {
      tabs.push("Recent PnL", "Holdings", "Activity", "Deposit / Withdrawal", "Transaction History")
    }

    if (env.NEXT_PUBLIC_DEV_ENV === "true") {
      tabs.push("Trader Stats", "Activity Feed", "Related Wallets")
    }

    return tabs
  }, [pathname])

  // TODO - this is a temporary solution to set the active tab based on the data
  useEffect(() => {
    if (tradesQuery.isLoading || !tradesQuery.data) return

    const openOrdersExist = tradesQuery.data.some((e) => e.status === TradeStatus.OPEN)

    setActiveTab(openOrdersExist ? "Open Orders" : "Closed Orders")
  }, [tradesQuery.data, tradesQuery.isLoading])

  const renderSelectedTab = () => {
    if (!activeTab) {
      return <Loader contained />
    }

    switch (activeTab) {
      case "Recent PnL":
        return <RecentPnLTable />
      case "Holdings":
        return <HoldingsTable />
      case "Activity":
        return <ActivityTable />
      case "Open Orders":
        return <OpenOrdersTable address={address} protocol={protocol} />
      case "Order History":
        return <OrdersHistoryTable address={address} />
      case "Activity Feed":
        return <ActivityFeed query={activityFeedQuery} className="rounded-lg bg-white/[0.02]" />
      default:
        return (
          <div className="grid size-full place-content-center rounded-lg bg-white/[0.02] text-text-muted">
            Unavailable
          </div>
        )
    }
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-3">
      <MainTab
        role="perp-trader-tab"
        className="ml-4 w-fit"
        activeTab={activeTab}
        onChange={setActiveTab}
        tabs={tabs.map((tab) => ({ value: tab, label: tab }))}
      />

      {renderSelectedTab()}
    </div>
  )
}

export default PerpTraderTabs
