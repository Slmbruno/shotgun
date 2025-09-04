"use client"

import React, { useMemo, useState } from "react"
import { usePathname } from "next/navigation"
import { Search } from "lucide-react"
import { parseAsInteger, parseAsStringLiteral, useQueryStates } from "nuqs"

import useSpotWalletData from "../_hooks/useSpotWalletData"

import useWalletDataClient from "~/app/trade/spot/_components/useWalletData"
import TradeBar from "~/app/trending/_components/TradeBar"
import MainTab from "~/components/MainTab"
import { Input } from "~/components/ui"
import { TableWrapper } from "~/components/ui/Table"

import { SortDir } from "@shotgun/types"
import { cn } from "@shotgun/utils"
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
  const [search, setSearch] = useState("")

  const [{ tab }, setParams] = useQueryStates({
    tab: parseAsStringLiteral(tabs).withDefault(tabs[0]!),
    page: parseAsInteger.withDefault(0),
    pageSize: parseAsInteger.withDefault(20),
    sortDir: parseAsStringLiteral(Object.values(SortDir)).withDefault(SortDir.DESC),
  })

  const { spotWallets } = useWalletDataClient()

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
          search={search}
        />
      ),
      "Token Performance": <TokenPerformanceTable walletData={walletData} search={search} />,
      "Trader Activity": <TraderActivityTable traderAddress={walletAddress} search={search} />,
    }),
    [walletAddress, walletData, userHoldings, search]
  )

  const showTradeBar =
    !pathname.includes("portfolio") &&
    spotWallets?.every((wallet) => wallet.address !== walletAddress)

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
        <div className="flex">
          <Input
            prefix={<Search size={16} className="stroke-foreground-tertiary" />}
            placeholder="Search by token name or address"
            type="text"
            className={showTradeBar ? "mr-4 w-[300px]" : "w-[300px]"}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          {showTradeBar && <TradeBar amountPresetKey={TPageKey.SPOT_ADDRESS} />}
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
