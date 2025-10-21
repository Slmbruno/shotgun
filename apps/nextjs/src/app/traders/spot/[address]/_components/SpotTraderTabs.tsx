"use client"

import React, { useMemo, useState } from "react"
import { usePathname } from "next/navigation"
import { Search } from "lucide-react"
import { parseAsInteger, parseAsStringLiteral, useQueryStates } from "nuqs"

import useSpotWalletData from "../_hooks/useSpotWalletData"
import useAggregatedPortfolioData from "~/app/portfolio/_hooks/useAggregatedPortfolioData"

import TradeBar from "~/app/_trending/_components/TradeBar"
import CloseAccountsButton from "~/app/portfolio/_components/CloseAccountsButton"
import useWalletDataClient from "~/app/trade/spot/_components/useWalletData"
import MainTab from "~/components/MainTab"
import { Input } from "~/components/ui"
import { TableWrapper } from "~/components/ui/Table"

import { SortDir } from "@shotgun/types"
import { cn } from "@shotgun/utils"
import { TPageKey } from "@shotgun/zustand/useSettingsStore"

import TokenHoldingsTable from "./TokenHoldingsTable"
import TokenPerformanceTable from "./TokenPerformanceTable"
import TraderActivityTable from "./TraderActivityTable"

const SpotTraderTabs = ({
  walletAddresses,
  tabs = ["Token Performance", "Trader Activity"],
  userHoldings = false,
  className = "",
}: {
  walletAddresses: string[]
  tabs?: readonly string[]
  userHoldings?: boolean
  className?: string
}) => {
  const [search, setSearch] = useState("")

  const [{ tab }, setParams] = useQueryStates({
    tab: parseAsStringLiteral(tabs).withDefault(tabs[0]!),
    page: parseAsInteger.withDefault(0),
    pageSize: parseAsInteger.withDefault(20),
    sortDir: parseAsStringLiteral(Object.values(SortDir)).withDefault(SortDir.DESC),
  })

  const pathname = usePathname()
  const isPortfolio = pathname.includes("portfolio")

  const { spotWallets } = useWalletDataClient()
  const walletData = useSpotWalletData(walletAddresses)
  const aggregatedWalletData = useAggregatedPortfolioData(walletAddresses)

  const dataToUse = useMemo(() => {
    return isPortfolio ? aggregatedWalletData : walletData
  }, [isPortfolio, aggregatedWalletData, walletData])

  const showTradeBar =
    !pathname.includes("portfolio") &&
    spotWallets.every((wallet) => !walletAddresses.includes(wallet.address))

  return (
    <div className={cn("flex min-h-0 flex-1 flex-col lg:min-h-[400px]", className)}>
      <div className="flex flex-col items-center justify-between lg:mb-3 lg:flex-row lg:items-center lg:justify-between lg:gap-3">
        <MainTab
          role="spot-trader-tab"
          className="scrollbar-hide w-full overflow-scroll border-b lg:w-fit lg:overflow-hidden lg:border-b-0"
          activeTab={tab}
          tabs={tabs.map((tab) => ({ value: tab, label: tab }))}
          onChange={async (tab) => {
            await setParams({ tab, page: 0, pageSize: 20, sortDir: SortDir.DESC })
          }}
        />

        <div className="flex gap-2 p-3 lg:p-0">
          <Input
            prefix={<Search size={16} className="stroke-foreground-tertiary" />}
            placeholder="Search by token name or address"
            type="text"
            className={cn("h-8 w-full lg:h-9 lg:w-[300px]", showTradeBar ? "mr-4" : "")}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          {showTradeBar && <TradeBar amountPresetKey={TPageKey.SPOT_ADDRESS} />}

          {isPortfolio && <CloseAccountsButton selectedWallets={walletAddresses} />}
        </div>
      </div>

      <TableWrapper>
        {tab === "Token Holdings" ? (
          <TokenHoldingsTable walletData={dataToUse} userHoldings={userHoldings} search={search} />
        ) : tab === "Token Performance" ? (
          <TokenPerformanceTable walletData={dataToUse} search={search} />
        ) : (
          <TraderActivityTable traderAddresses={walletAddresses} search={search} />
        )}
      </TableWrapper>
    </div>
  )
}

export default SpotTraderTabs
