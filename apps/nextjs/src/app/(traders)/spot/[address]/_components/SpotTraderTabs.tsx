"use client"

import React, { useMemo } from "react"
import { parseAsInteger, parseAsStringLiteral, useQueryStates } from "nuqs"

import useSpotWalletData from "../_hooks/useSpotWalletData"

import MainTab from "~/components/MainTab"
import { TableWrapper } from "~/components/ui/Table"

import { SortDir } from "@shotgun/types"

import { useIsDesktop } from "~/context/ScreenWidthProvider"
import TokenHoldingsTable from "./TokenHoldingsTable"
import TokenPerformanceTable from "./TokenPerformanceTable"
import TraderActivityTable from "./TraderActivityTable"

const tabs = ["Token Holdings", "Token Performance", "Trader Activity"] as const

const SpotTraderTabs = ({ address }: { address: string }) => {
  const [{ tab }, setParams] = useQueryStates({
    tab: parseAsStringLiteral(tabs).withDefault("Token Holdings"),
    page: parseAsInteger.withDefault(0),
    pageSize: parseAsInteger.withDefault(20),
    sortDir: parseAsStringLiteral(Object.values(SortDir)).withDefault(SortDir.DESC),
  })

  const isDesktop = useIsDesktop()

  const walletData = useSpotWalletData(address)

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
          tabs={tabs.map((tab) => ({ value: tab, label: tab }))}
          onChange={async (tab) => {
            await setParams({ tab, page: 0, pageSize: 20, sortDir: SortDir.DESC })
          }}
        />
      </div>

      {tableComponents[tab]}
    </Wrapper>
  )
}

export default SpotTraderTabs
