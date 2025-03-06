"use client"

import React, { useMemo, useState } from "react"
import { usePathname } from "next/navigation"

import MainTab from "~/components/MainTab"

import { env } from "~/env"
import TokenPerformanceTable from "./TokenPerformanceTable"
import TraderActivityTable from "./TraderActivityTable"

const SpotTraderTabs = () => {
  const [activeTab, setActiveTab] = useState("Token Performance")

  const pathname = usePathname()

  const tabs = useMemo(() => {
    const tabs = ["Token Performance", "Trader Activity"]

    if (pathname.includes("my-wallet")) {
      tabs.push("Deposit / Withdrawal", "Transaction History")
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
        return <TraderActivityTable />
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
        role="spot-trader-tab"
        className="border-b border-white/[0.05] lg:ml-4 lg:w-fit"
        activeTab={activeTab}
        onChange={setActiveTab}
        tabs={tabs.map((tab) => ({ value: tab, label: tab }))}
      />

      {renderSelectedTab()}
    </div>
  )
}

export default SpotTraderTabs
