"use client"

import React, { useMemo } from "react"
import { parseAsStringLiteral, useQueryState } from "nuqs"

import useSpotWalletData from "../_hooks/useSpotWalletData"

import MainTab from "~/components/MainTab"
import { TableWrapper } from "~/components/ui/Table"

import { useIsDesktop } from "~/context/ScreenWidthProvider"
import TokenHoldingsTable from "./TokenHoldingsTable"
import TokenPerformanceTable from "./TokenPerformanceTable"
import TraderActivityTable from "./TraderActivityTable"

const tabs = ["Token Holdings", "Token Performance", "Trader Activity"] as const

const SpotTraderTabs = ({ address }: { address: string }) => {
  const [tab, setTab] = useQueryState(
    "tab",
    parseAsStringLiteral(tabs).withDefault("Token Holdings")
  )

  const isDesktop = useIsDesktop()

  // Lift data fetching to parent to avoid re-fetching on tab switches
  const walletData = useSpotWalletData(address)

  // Memoize the table components to prevent re-creation on every render
  const tableComponents = useMemo(
    () => ({
      "Token Holdings": <TokenHoldingsTable walletData={walletData} />,
      "Token Performance": <TokenPerformanceTable walletData={walletData} />,
      "Trader Activity": <TraderActivityTable />,
    }),
    [walletData]
  )

  const Wrapper = isDesktop ? TableWrapper : "div"

  return (
    <Wrapper className="bg-foreground/[0.01]! flex min-h-0 flex-1 flex-col">
      <div className="bg-card border-b border-white/[0.03]">
        <MainTab
          role="spot-trader-tab"
          className="scrollbar-hide w-full overflow-scroll lg:w-fit lg:overflow-hidden"
          activeTab={tab}
          onChange={setTab}
          tabs={tabs.map((tab) => ({ value: tab, label: tab }))}
        />
      </div>

      {tableComponents[tab]}
    </Wrapper>
  )
}

export default SpotTraderTabs
