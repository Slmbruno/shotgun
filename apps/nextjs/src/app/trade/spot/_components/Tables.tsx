import React, { useEffect, useMemo, useState } from "react"
import { ChefHat, Eye, EyeOff, Star, UserCircle, Zap } from "lucide-react"

import { useLimitOrdersQuery } from "@shotgun/hooks/execution"

import InstantTradingPanel from "~/app/trade/spot/_components/InstantTradingPanel"
import MainTab from "~/components/MainTab"
import { Button } from "~/components/ui"
import { TableWrapper } from "~/components/ui/Table"
import { Tooltip, TooltipContent, TooltipTrigger } from "~/components/ui/Tooltip"

import { TokenInfo } from "@shotgun/types/trending"
import { cn } from "@shotgun/utils"
import { formatAmount } from "@shotgun/utils/format"
import { useSettingsStore } from "@shotgun/zustand"

import { executionApiBaseUrl } from "~/constants"
import { useIsDesktop } from "~/context/ScreenWidthProvider"
import useSpotTradingStore from "../useSpotTradingStore"
import useWebsocketClient from "../WebsocketClient"
import AllTradesTable, { TradesFilter } from "./AllTradesTable"
import DevTokensTable from "./DevTokensTable"
import HoldersTable from "./HoldersTable"
import SpotLimitOrdersTable from "./SpotLimitOrdersTable"
import TopTradersTable from "./TopTradersTable"
import TradesPanelToggle from "./TradesPanelToggle"
import WebsocketStatusButton from "./WebsocketStatusButton"
import YourHoldingsTable from "./YourHoldingsTable"

const tableTabs = [
  "Pool Trades",
  "Your Holdings",
  "Limit Orders",
  "Holders",
  "Top Traders",
  "Dev Tokens",
] as const
type TableTab = (typeof tableTabs)[number]

type Props = {
  token?: TokenInfo
}

const Tables = ({ token }: Props) => {
  const isDesktop = useIsDesktop()
  const [filter, setFilter] = useState<TradesFilter>(null)
  const [activeTableTab, setActiveTableTab] = useState<TableTab>("Pool Trades")

  const { pause, resume, isPaused } = useWebsocketClient()
  const hideLowHoldings = useSettingsStore((s) => s.hideLowHoldings)
  const toggleLowHoldings = useSettingsStore((s) => s.actions.toggleLowHoldings)
  const holders = useSpotTradingStore((s) => s.holders)
  const devInfo = useSpotTradingStore((s) => s.devInfo)
  const showTradesPanel = useSettingsStore((s) => s.tradesPanel)
  const showInstantTradingPanel = useSettingsStore((s) => s.showInstantTradingPanel)
  const setShowInstantTradingPanel = useSettingsStore((s) => s.actions.setShowInstantTradingPanel)

  const { data, isLoading } = useLimitOrdersQuery(executionApiBaseUrl)

  const pendingLimitOrders = useMemo(() => (isLoading ? 0 : (data?.length ?? 0)), [data, isLoading])

  const filteredTableTabs = useMemo(() => {
    return showTradesPanel ? tableTabs.filter((tab) => tab !== "Pool Trades") : tableTabs
  }, [showTradesPanel])

  useEffect(() => {
    setActiveTableTab(showTradesPanel ? "Your Holdings" : "Pool Trades")
  }, [showTradesPanel])

  const renderTable = () => {
    switch (activeTableTab) {
      case "Pool Trades":
        return <AllTradesTable filter={filter} />
      case "Limit Orders":
        return <SpotLimitOrdersTable />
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

  const Wrapper = isDesktop ? TableWrapper : "div"

  return (
    <Wrapper className="flex h-full min-h-0 flex-col">
      {showInstantTradingPanel && isDesktop && (
        <InstantTradingPanel onClose={() => setShowInstantTradingPanel(false)} />
      )}

      <div className="flex w-full items-center justify-between border-b pr-2">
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
              ) : tab === "Limit Orders" ? (
                <>
                  {tab} ({pendingLimitOrders})
                </>
              ) : tab === "Holders" ? (
                <>
                  {tab} ({formatAmount(holders.count)})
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

        <div className="hidden items-center gap-1 py-1 lg:flex">
          {activeTableTab === "Pool Trades" && (
            <>
              <Button
                variant="ghost"
                className={cn("h-6! rounded! px-1.5! text-xs", {
                  "text-primary!": filter === "favorites",
                })}
                onClick={() => setFilter((prev) => (prev === "favorites" ? null : "favorites"))}
              >
                <Star className="size-3" /> Fav
              </Button>
              <Button
                variant="ghost"
                className={cn("h-6! rounded! px-1.5! text-xs", {
                  "text-primary!": filter === "dev",
                })}
                onClick={() => setFilter((prev) => (prev === "dev" ? null : "dev"))}
              >
                <ChefHat className="size-3" /> Dev
              </Button>
              <Button
                variant="ghost"
                className={cn("h-6! rounded! px-1.5! text-xs", {
                  "text-primary!": filter === "you",
                })}
                onClick={() => setFilter((prev) => (prev === "you" ? null : "you"))}
              >
                <UserCircle className="size-3" /> You
              </Button>
            </>
          )}

          {activeTableTab === "Your Holdings" && (
            <>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={toggleLowHoldings}
                    className={cn("h-6! rounded! px-1.5! text-xs")}
                  >
                    {hideLowHoldings ? <EyeOff size={12} /> : <Eye size={12} />}
                    {hideLowHoldings ? "Show Hidden" : "Hide <$0.1"}
                  </Button>
                </TooltipTrigger>
                <TooltipContent>
                  {hideLowHoldings ? "Show holdings below $0.1" : "Hide holdings below $0.1"}
                </TooltipContent>
              </Tooltip>
            </>
          )}

          <Button
            variant="outline"
            className={cn(
              "border-primary text-primary hover:bg-primary/10 h-6! rounded! px-1.5! text-xs"
            )}
            onClick={() => setShowInstantTradingPanel(!showInstantTradingPanel)}
          >
            <Zap className="fill-primary size-3" />
            Instant Trade
          </Button>

          <TradesPanelToggle />
        </div>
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
