import React, { useState } from "react"
import { Pause } from "lucide-react"

import { TokenInfo } from "node_modules/@shotgun/hooks/src/trade/useGetTokenInfo"

import MainTab from "~/components/MainTab"
import { TableWrapper } from "~/components/ui/Table"

import useWebsocketClient from "../WebsocketClient"
import AllTradesTable from "./AllTradesTable"
import DevTokensTable from "./DevTokensTable"
import TopHoldersTable from "./TopHoldersTable"
import TopTradersTable from "./TopTradersTable"
import YourHoldingsTable from "./YourHoldingsTable"

const tableTabs = [
  "All Trades",
  "Your Holdings",
  "Top Holders",
  "Top Traders",
  "Dev Tokens",
] as const
type TableTab = (typeof tableTabs)[number]

const Tables = ({ token }: { token?: TokenInfo }) => {
  const [activeTableTab, setActiveTableTab] = useState<TableTab>("All Trades")

  const { pause, resume, isPaused } = useWebsocketClient()

  const renderTable = () => {
    switch (activeTableTab) {
      case "All Trades":
        return (
          <AllTradesTable
            tokenAddress={token?.address ?? ""}
            poolAddress={token?.pool.address ?? ""}
          />
        )
      case "Your Holdings":
        return <YourHoldingsTable />
      case "Top Holders":
        return <TopHoldersTable address={token?.address ?? ""} />
      case "Top Traders":
        return <TopTradersTable address={token?.address ?? ""} tokenData={token} />
      case "Dev Tokens":
        return <DevTokensTable deployerAddress={token?.pool.dev_address ?? ""} />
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
      <div className="border-border flex items-center justify-between border-b">
        <MainTab
          role="perps-trader-tab"
          className="scrollbar-hide w-full overflow-scroll lg:w-fit"
          activeTab={activeTableTab}
          onChange={(tab) => setActiveTableTab(tab)}
          tabs={tableTabs.map((tab) => ({ value: tab, label: tab }))}
        />

        {activeTableTab === "All Trades" && (
          <div className="flex items-center gap-2 pr-4">
            {isPaused ? (
              <Pause className="text-primary size-4" />
            ) : (
              <div className="bg-primary/40 animate- relative flex size-3 items-center gap-1 rounded-full">
                <div className="text-primary bg-primary absolute-center size-2 animate-ping rounded-full" />
              </div>
            )}
          </div>
        )}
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
