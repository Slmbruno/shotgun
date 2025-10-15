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
}: {
  walletAddresses: string[]
  tabs?: readonly string[]
  userHoldings?: boolean
}) => {
  const [search, setSearch] = useState("")

  const [{ tab }, setParams] = useQueryStates({
    tab: parseAsStringLiteral(tabs).withDefault(tabs[0]!),
    page: parseAsInteger.withDefault(0),
    pageSize: parseAsInteger.withDefault(20),
    sortDir: parseAsStringLiteral(Object.values(SortDir)).withDefault(SortDir.DESC),
  })

  const { spotWallets } = useWalletDataClient()

  const pathname = usePathname()

  const isPortfolio = pathname.includes("portfolio")

  const walletData = useSpotWalletData(walletAddresses)
  const aggregatedWalletData = useAggregatedPortfolioData(walletAddresses)

  const dataToUse = useMemo(() => {
    return isPortfolio ? aggregatedWalletData : walletData
  }, [isPortfolio, aggregatedWalletData, walletData])

  const tableComponents = useMemo(
    () => ({
      "Token Holdings": (
        <TokenHoldingsTable walletData={dataToUse} userHoldings={userHoldings} search={search} />
      ),
      "Token Performance": <TokenPerformanceTable walletData={dataToUse} search={search} />,
      "Trader Activity": <TraderActivityTable traderAddresses={walletAddresses} search={search} />,
    }),
    [walletAddresses, dataToUse, userHoldings, search]
  )

  const showTradeBar =
    !pathname.includes("portfolio") &&
    spotWallets.every((wallet) => !walletAddresses.includes(wallet.address))

  return (
    <div className="flex min-h-[400px] flex-1 flex-col">
      <div className="mb-3 hidden items-center justify-between lg:flex">
        <MainTab
          role="spot-trader-tab"
          className="scrollbar-hide w-full overflow-scroll lg:w-fit lg:overflow-hidden"
          activeTab={tab}
          tabs={tabs.map((tab) => ({ value: tab, label: tab }))}
          onChange={async (tab) => {
            await setParams({ tab, page: 0, pageSize: 20, sortDir: SortDir.DESC })
          }}
        />

        <div className="flex gap-2">
          <Input
            prefix={<Search size={16} className="stroke-foreground-tertiary" />}
            placeholder="Search by token name or address"
            type="text"
            className={showTradeBar ? "mr-4 w-[300px]" : "w-[300px]"}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          {showTradeBar && <TradeBar amountPresetKey={TPageKey.SPOT_ADDRESS} />}

          {isPortfolio && <CloseAccountsButton selectedWallets={walletAddresses} />}
        </div>
      </div>

      <TableWrapper>{tableComponents[tab as keyof typeof tableComponents]}</TableWrapper>

      <div className="bg-background inset-x-0 bottom-0 z-50 flex justify-between border-t lg:hidden">
        <button
          className={cn(
            "inline-flex h-12 flex-1 items-center justify-center gap-x-2",
            tab === "Token Performance" && "text-primary"
          )}
          onClick={() => setParams({ tab: "Token Performance" })}
        >
          Token Performance
        </button>

        <button
          className={cn(
            "inline-flex h-12 flex-1 items-center justify-center gap-x-2",
            tab === "Trader Activity" && "text-primary"
          )}
          onClick={() => setParams({ tab: "Trader Activity" })}
        >
          Trader Activity
        </button>
      </div>
    </div>
  )
}

export default SpotTraderTabs
