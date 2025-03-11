"use client"

import React from "react"
// import { usePathname } from "next/navigation"
import { parseAsStringLiteral, useQueryState } from "nuqs"

import MainTab from "~/components/MainTab"

// import { env } from "~/env"
import TokenPerformanceTable from "./TokenPerformanceTable"
import TraderActivityTable from "./TraderActivityTable"

const tabs = ["Token Performance", "Trader Activity"] as const

const SpotTraderTabs = () => {
  const [tab, setTab] = useQueryState(
    "tab",
    parseAsStringLiteral(tabs).withDefault("Token Performance")
  )

  // const pathname = usePathname()

  // if (pathname.includes("my-wallet")) {
  //   tabs.push("Deposit / Withdrawal", "Transaction History")
  // }
  // if (env.NEXT_PUBLIC_DEV_ENV === "true") {
  //   tabs.push("Trader Stats", "Related Wallets", "Copy Trade")
  // }

  const renderSelectedTab = () => {
    switch (tab) {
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
        className="scrollbar-hide overflow-scroll border-b border-white/[0.05] lg:ml-4 lg:w-fit"
        activeTab={tab}
        onChange={setTab}
        tabs={tabs.map((tab) => ({ value: tab, label: tab }))}
      />

      {renderSelectedTab()}
    </div>
  )
}

export default SpotTraderTabs
