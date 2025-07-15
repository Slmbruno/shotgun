import React, { useState } from "react"

import MainTab from "~/components/MainTab"
import { TableWrapper } from "~/components/ui/Table"

import { TokenInfo } from "@shotgun/types/trending"
import { formatAmount } from "@shotgun/utils/format"

import useSpotTradingStore from "../useSpotTradingStore"
import useWebsocketClient from "../WebsocketClient"
import AllTradesTable from "./AllTradesTable"
import DevTokensTable from "./DevTokensTable"
import HoldersTable from "./HoldersTable"
import TopTradersTable from "./TopTradersTable"
import WebsocketStatusButton from "./WebsocketStatusButton"
import YourHoldingsTable from "./YourHoldingsTable"

const tableTabs = ["All Trades", "Your Holdings", "Holders", "Top Traders", "Dev Tokens"] as const
type TableTab = (typeof tableTabs)[number]

type Props = {
  token?: TokenInfo
}

const Tables = ({ token }: Props) => {
  const [activeTableTab, setActiveTableTab] = useState<TableTab>("All Trades")

  const { pause, resume, isPaused } = useWebsocketClient()

  const { holders: holdersData, devInfo } = useSpotTradingStore()

  const renderTable = () => {
    switch (activeTableTab) {
      case "All Trades":
        return <AllTradesTable />
      case "Your Holdings":
        return <YourHoldingsTable />
      case "Holders":
        return <HoldersTable />
      case "Top Traders":
        return <TopTradersTable tokenData={token} />
      case "Dev Tokens":
        return <DevTokensTable />
      default:
        return (
          <div className="text-muted-foreground grid size-full place-content-center">
            Unavailable
          </div>
        )
    }
  }

  return (
    <TableWrapper className="flex min-h-0 flex-1 flex-col">
      <div className="flex items-center justify-between border-b">
        <MainTab
          role="perps-trader-tab"
          className="scrollbar-hide w-full overflow-scroll lg:w-fit"
          activeTab={activeTableTab}
          onChange={(tab) => setActiveTableTab(tab)}
          tabs={tableTabs.map((tab) => ({
            value: tab,
            label:
              tab === "All Trades" ? (
                <>
                  {tab}
                  <WebsocketStatusButton isPaused={isPaused} />
                </>
              ) : tab === "Holders" ? (
                <>
                  {tab} (
                  {formatAmount(holdersData?.holders ?? 0, { abbreviate: true, decimals: 0 })})
                </>
              ) : tab === "Dev Tokens" ? (
                <>
                  {tab} ({devInfo?.migrated ?? "--"}/{devInfo?.total ?? "--"})
                </>
              ) : (
                tab
              ),
          }))}
        />
      </div>

      <div
        onMouseEnter={() => activeTableTab === "All Trades" && pause()}
        onMouseLeave={() => activeTableTab === "All Trades" && resume()}
        className="flex size-full min-h-0 flex-1 flex-col"
      >
        {renderTable()}
      </div>
    </TableWrapper>
  )
}

export default Tables
