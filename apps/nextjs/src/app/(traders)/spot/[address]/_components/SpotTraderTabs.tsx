"use client"

import React from "react"
// import { usePathname } from "next/navigation"
import { parseAsStringLiteral, useQueryState } from "nuqs"

import MainTab from "~/components/MainTab"
import { TableWrapper } from "~/components/ui/Table"

import { useIsDesktop } from "~/context/ScreenWidthProvider"
// import { env } from "~/env"
import TokenPerformanceTable from "./TokenPerformanceTable"
import TraderActivityTable from "./TraderActivityTable"

const tabs = ["Token Performance", "Trader Activity"] as const

const SpotTraderTabs = () => {
  const [tab, setTab] = useQueryState(
    "tab",
    parseAsStringLiteral(tabs).withDefault("Token Performance")
  )

  const isDesktop = useIsDesktop()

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
          <div className="text-muted-foreground grid size-full place-content-center rounded-lg bg-white/[0.02]">
            Unavailable
          </div>
        )
    }
  }

  const Wrapper = isDesktop ? TableWrapper : "div"

  return (
    <Wrapper className="flex min-h-0 flex-1 flex-col">
      <div className="border-b border-white/[0.03]">
        <MainTab
          role="spot-trader-tab"
          className="scrollbar-hide w-full overflow-scroll lg:w-fit lg:overflow-hidden"
          activeTab={tab}
          onChange={setTab}
          tabs={tabs.map((tab) => ({ value: tab, label: tab }))}
        />
      </div>

      {renderSelectedTab()}
    </Wrapper>
  )
}

export default SpotTraderTabs
