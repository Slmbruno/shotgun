import React, { useEffect, useMemo, useState } from "react"
import { Eye, EyeOff } from "lucide-react"

import MainTab from "~/components/MainTab"
import { Button } from "~/components/ui"
import { TableWrapper } from "~/components/ui/Table"
import { Tooltip, TooltipContent, TooltipTrigger } from "~/components/ui/Tooltip"

import { TokenInfo } from "@shotgun/types/trending"
import { formatAmount } from "@shotgun/utils/format"
import { useSettingsStore } from "@shotgun/zustand"

import { useIsDesktop } from "~/context/ScreenWidthProvider"
import useSpotTradingStore from "../useSpotTradingStore"
import useWebsocketClient from "../WebsocketClient"
import AllTradesTable from "./AllTradesTable"
import DevTokensTable from "./DevTokensTable"
import HoldersTable from "./HoldersTable"
import TopTradersTable from "./TopTradersTable"
import WebsocketStatusButton from "./WebsocketStatusButton"
import YourHoldingsTable from "./YourHoldingsTable"

const tableTabs = ["Pool Trades", "Your Holdings", "Holders", "Top Traders", "Dev Tokens"] as const
type TableTab = (typeof tableTabs)[number]

type Props = {
  token?: TokenInfo
  showTradesPanel: boolean
}

const Tables = ({ token, showTradesPanel }: Props) => {
  const isDesktop = useIsDesktop()
  const [activeTableTab, setActiveTableTab] = useState<TableTab>("Pool Trades")

  const { pause, resume, isPaused } = useWebsocketClient()
  const hideLowHoldings = useSettingsStore((s) => s.hideLowHoldings)
  const { toggleLowHoldings } = useSettingsStore((s) => s.actions)
  const { holders: holdersData, devInfo } = useSpotTradingStore()

  const filteredTableTabs = useMemo(() => {
    return showTradesPanel ? tableTabs.filter((tab) => tab !== "Pool Trades") : tableTabs
  }, [showTradesPanel])

  useEffect(() => {
    setActiveTableTab(showTradesPanel ? "Your Holdings" : "Pool Trades")
  }, [showTradesPanel])

  const renderTable = () => {
    switch (activeTableTab) {
      case "Pool Trades":
        return <AllTradesTable />
      case "Your Holdings":
        return <YourHoldingsTable hideLowHoldings={hideLowHoldings} />
      case "Holders":
        return <HoldersTable />
      case "Top Traders":
        return <TopTradersTable tokenData={token} />
      case "Dev Tokens":
        return <DevTokensTable />
      default:
        return (
          <div className="text-foreground-tertiary grid size-full place-content-center">
            Unavailable
          </div>
        )
    }
  }

  useEffect(() => {}, [showTradesPanel])

  const Wrapper = isDesktop ? TableWrapper : "div"

  return (
    <Wrapper className="flex size-full flex-col">
      <div className="flex items-center justify-between border-b">
        <MainTab
          role="perps-trader-tab"
          className="scrollbar-hide w-full overflow-scroll lg:w-fit"
          activeTab={activeTableTab}
          onChange={(tab) => setActiveTableTab(tab)}
          tabs={filteredTableTabs.map((tab) => ({
            value: tab,
            label:
              tab === "Pool Trades" ? (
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

        {activeTableTab === "Your Holdings" && (
          <div className="flex items-center gap-2">
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={toggleLowHoldings}
                  className="text-foreground-secondary!"
                >
                  {hideLowHoldings ? <EyeOff size={12} /> : <Eye size={12} />}
                  {hideLowHoldings ? "Show Hidden" : "Hide <$0.1"}
                </Button>
              </TooltipTrigger>
              <TooltipContent>
                {hideLowHoldings ? "Show holdings below $0.1" : "Hide holdings below $0.1"}
              </TooltipContent>
            </Tooltip>
          </div>
        )}
      </div>

      <div
        onMouseEnter={() => activeTableTab === "Pool Trades" && pause()}
        onMouseLeave={() => activeTableTab === "Pool Trades" && resume()}
        className="flex size-full min-h-0 flex-1 flex-col"
      >
        {renderTable()}
      </div>
    </Wrapper>
  )
}

export default Tables
