"use client"

import React, { useEffect, useMemo, useState } from "react"
import { useParams, usePathname } from "next/navigation"

import usePerpTraderParams from "../_hooks/usePerpTraderParams"
import { useTraderActivityFeedQuery } from "../../_hooks"
import { useTraderTradesQuery } from "@shotgun/hooks/perps"

import { ActivityFeed } from "../../_components"
import Loader from "~/components/Loader"
import MainTab from "~/components/MainTab"

import { SortDir } from "@shotgun/types"

import { perpsApiBaseUrl } from "~/constants"
import { env } from "~/env"
import OpenOrdersTable from "./OpenOrdersTable"
import OrdersHistoryTable from "./OrdersHistoryTable"

const PerpTraderTabs = () => {
  const [{ protocol, page, pageSize }, setParams] = usePerpTraderParams()

  const [activeTab, setActiveTab] = useState<string | null>(null)

  const pathname = usePathname()
  const { address } = useParams<{ address: string }>()

  // TODO: find a better way to decide which tab is opened by default
  const openTradesQuery = useTraderTradesQuery(perpsApiBaseUrl, {
    address,
    protocol,
    isOpen: true,
    limit: pageSize,
    offset: page * pageSize,
    sortDir: SortDir.DESC,
  })

  const activityFeedQuery = useTraderActivityFeedQuery(address, 10, protocol)

  const tabs = useMemo(() => {
    const tabs = ["Open Orders", "Order History"]

    if (pathname.includes("my-wallet")) {
      tabs.push("Deposit / Withdrawal", "Transaction History")
    }

    if (env.NEXT_PUBLIC_DEV_ENV === "true") {
      tabs.push("Trader Stats", "Activity Feed", "Related Wallets")
    }

    return tabs
  }, [pathname])

  useEffect(() => {
    if (!openTradesQuery.data) return

    const shouldBeOpenOrders = openTradesQuery.data.total > 0
    const targetTab = shouldBeOpenOrders ? "Open Orders" : "Order History"

    if (activeTab !== targetTab) {
      setActiveTab(targetTab)
    }
  }, [openTradesQuery.data, activeTab])

  const renderSelectedTab = () => {
    if (!activeTab) {
      return <Loader contained />
    }

    switch (activeTab) {
      case "Open Orders":
        return <OpenOrdersTable address={address} protocol={protocol} />
      case "Order History":
        return <OrdersHistoryTable address={address} />
      case "Activity Feed":
        return <ActivityFeed query={activityFeedQuery} className="rounded-lg bg-white/[0.02]" />
      default:
        return (
          <div className="grid size-full place-content-center rounded-lg bg-white/[0.02] text-muted-foreground">
            Unavailable
          </div>
        )
    }
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-3">
      <MainTab
        role="perps-trader-tab"
        className="scrollbar-hide overflow-scroll border-b border-white/[0.05] lg:ml-4 lg:w-fit"
        activeTab={activeTab}
        onChange={setActiveTab}
        onClick={async () => await setParams({ page: 0, pageSize: 20 })}
        tabs={tabs.map((tab) => ({ value: tab, label: tab }))}
      />

      {renderSelectedTab()}
    </div>
  )
}

export default PerpTraderTabs
