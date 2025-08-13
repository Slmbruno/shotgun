"use client"

import React, { useMemo } from "react"
import { usePathname } from "next/navigation"
import { parseAsInteger, parseAsStringLiteral, useQueryStates } from "nuqs"

import useSpotWalletData from "../_hooks/useSpotWalletData"

import TradeBar from "~/app/trending/_components/TradeBar"
import MainTab from "~/components/MainTab"
import { TableWrapper } from "~/components/ui/Table"

import { SortDir } from "@shotgun/types"
import { TPageKey } from "@shotgun/zustand/useSettingsStore"

import TokenHoldingsTable from "./TokenHoldingsTable"
// import TokenHoldingsTable from "./TokenHoldingsTable"
import TokenPerformanceTable from "./TokenPerformanceTable"
import TraderActivityTable from "./TraderActivityTable"

const SpotTraderTabs = ({
  walletAddress,
  tabs = ["Token Performance", "Trader Activity"],
  userHoldings = false,
}: {
  walletAddress: string
  tabs?: readonly string[]
  userHoldings?: boolean
}) => {
  const [{ tab }, setParams] = useQueryStates({
    tab: parseAsStringLiteral(tabs).withDefault(tabs[0]!),
    page: parseAsInteger.withDefault(0),
    pageSize: parseAsInteger.withDefault(20),
    sortDir: parseAsStringLiteral(Object.values(SortDir)).withDefault(SortDir.DESC),
  })

  const pathname = usePathname()
  // const isDesktop = useIsDesktop()

  const walletData = useSpotWalletData(walletAddress)

  const tableComponents = useMemo(
    () => ({
      "Token Holdings": (
        <TokenHoldingsTable
          walletData={walletData}
          walletAddress={walletAddress}
          userHoldings={userHoldings}
        />
      ),
      "Token Performance": <TokenPerformanceTable walletData={walletData} />,
      "Trader Activity": <TraderActivityTable traderAddress={walletAddress} />,
    }),
    [walletAddress, walletData, userHoldings]
  )

  // const Wrapper = isDesktop ? TableWrapper : "div"

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-3">
      <div className="flex items-center justify-between">
        <MainTab
          role="spot-trader-tab"
          className="scrollbar-hide w-full overflow-scroll lg:w-fit lg:overflow-hidden"
          activeTab={tab}
          tabs={tabs.map((tab) => ({ value: tab, label: tab }))}
          onChange={async (tab) => {
            await setParams({ tab, page: 0, pageSize: 20, sortDir: SortDir.DESC })
          }}
        />
        {!pathname.includes("portfolio") && <TradeBar amountPresetKey={TPageKey.SPOT_ADDRESS} />}
      </div>

      <TableWrapper>{tableComponents[tab as keyof typeof tableComponents]}</TableWrapper>
    </div>
  )
}

export default SpotTraderTabs
