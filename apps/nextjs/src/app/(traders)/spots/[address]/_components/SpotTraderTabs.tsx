"use client"

import React, { useMemo, useState } from "react"
import { usePathname } from "next/navigation"
import { Filter } from "lucide-react"

import MainTab from "~/components/MainTab"
import { Button } from "~/components/ui"

import { env } from "~/env"
import TokenPerformanceTable from "./TokenPerformanceTable"
import TradeActivityTable from "./TradeActivityTable"

const SpotTraderTabs = () => {
  const [activeTab, setActiveTab] = useState("Token Performance")

  const pathname = usePathname()

  const tabs = useMemo(() => {
    const tabs = ["Token Performance", "Trader Activity"]

    if (pathname.includes("my-wallet")) {
      tabs.push("Deposit / Widthrawal", "Transaction History")
    }

    if (env.NEXT_PUBLIC_DEV_ENV === "true") {
      tabs.push("Trader Stats", "Related Wallets", "Copy Trade")
    }

    return tabs
  }, [pathname])

  const renderSelectedTab = () => {
    switch (activeTab) {
      case "Token Performance":
        return <TokenPerformanceTable />
      case "Trader Activity":
        return <TradeActivityTable />
      default:
        return (
          <div className="grid size-full place-content-center rounded-lg bg-white/[0.02] text-text-muted">
            Unavailable
          </div>
        )
    }
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="flex items-center justify-between">
        <MainTab
          role="spot-trader-tab"
          color="bg-primary"
          className="mb-6 ml-4 w-fit"
          activeTab={activeTab}
          onChange={setActiveTab}
          tabs={tabs.map((tab) => ({ value: tab, label: tab }))}
        />

        <Button variant="outline" size="sm" className="gap-2">
          <Filter size={16} className="stroke-text-secondary" />
          Filters
        </Button>
      </div>

      {renderSelectedTab()}
    </div>
  )
}

export default SpotTraderTabs
