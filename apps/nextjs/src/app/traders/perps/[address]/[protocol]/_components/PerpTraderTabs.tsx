"use client"

import React, { useEffect, useMemo } from "react"
import { useParams, usePathname } from "next/navigation"

import usePerpTraderParams from "../_hooks/usePerpTraderParams"
import { useTraderActivityFeedQuery } from "../../../_hooks"
import { useTraderTradesQuery } from "@shotgun/hooks/perps"
import { useHyperliquidQuery } from "@shotgun/hooks/perps/hyperliquid"

import { ActivityFeed } from "../../../_components"
import RecentFillsTable from "~/app/trade/perps/_components/RecentFillsTable"
import Loader from "~/components/Loader"
import MainTab from "~/components/MainTab"
import { TableWrapper } from "~/components/ui/Table"

import { SortDir } from "@shotgun/types"
import { PerpsProtocolKeys } from "@shotgun/types/protocols"
import { cn } from "@shotgun/utils"

import { perpsApiBaseUrl } from "~/constants"
import { env } from "~/env"
import ClosedTradesTable from "./ClosedTradesTable"
import OpenTradesTable from "./OpenTradesTable"

const PerpTraderTabs = ({ className = "" }: { className?: string }) => {
  const [{ page, pageSize, tab }, setParams] = usePerpTraderParams()

  const { protocol } = useParams<{ protocol: PerpsProtocolKeys }>()

  const pathname = usePathname()
  const { address } = useParams<{ address: string }>()

  // TODO: find a better way to decide which tab is opened by default
  const tradesQuery = useTraderTradesQuery(
    perpsApiBaseUrl,
    {
      address,
      protocol,
      isOpen: true,
      limit: pageSize,
      offset: page * pageSize,
      sortDir: SortDir.DESC,
    },
    { enabled: protocol !== PerpsProtocolKeys.HYPERLIQUID }
  )

  const { data: hyperliquidData, isLoading } = useHyperliquidQuery(
    perpsApiBaseUrl,
    address,
    protocol
  )

  const openTradesQuery = useMemo(() => {
    if (protocol === PerpsProtocolKeys.HYPERLIQUID) {
      return {
        data: {
          response: hyperliquidData?.trades.open ?? [],
          total: hyperliquidData?.trades.open.length ?? 0,
        },
        isLoading,
      }
    }

    return tradesQuery
  }, [isLoading, hyperliquidData, protocol, tradesQuery])

  //TODO: duplicated
  const tabs = useMemo(() => {
    const tabs = ["Open Trades", "Recent Fills", "Closed Trades"]

    if (pathname.includes("my-wallet")) {
      tabs.push("Deposit / Withdrawal", "Transaction History")
    }

    if (env.NEXT_PUBLIC_DEV_ENV === "true") {
      tabs.push("Trader Stats", "Activity Feed", "Related Wallets")
    }

    return tabs
  }, [pathname])

  const activityFeedQuery = useTraderActivityFeedQuery(address, 10, protocol)

  useEffect(() => {
    if (!openTradesQuery.data || tab !== null || isLoading) return

    const shouldBeOpenOrders = openTradesQuery.data.total > 0
    const targetTab = shouldBeOpenOrders ? "Open Trades" : "Closed Trades"

    void setParams({ tab: targetTab })
  }, [openTradesQuery.data, tab, isLoading])

  const renderSelectedTab = () => {
    if (!tab) {
      return <Loader contained />
    }

    switch (tab) {
      case "Open Trades":
        return <OpenTradesTable address={address} protocol={protocol} />
      case "Recent Fills":
        return (
          <TableWrapper>
            <RecentFillsTable data={hyperliquidData?.fills ?? []} />
          </TableWrapper>
        )
      case "Closed Trades":
        return <ClosedTradesTable address={address} protocol={protocol} />
      case "Activity Feed":
        return <ActivityFeed query={activityFeedQuery} className="rounded-lg bg-white/2" />
      default:
        return (
          <div className="text-foreground-tertiary flex h-full w-full items-center justify-center rounded-lg bg-white/2">
            Unavailable
          </div>
        )
    }
  }

  return (
    <div className={cn("flex min-h-0 flex-1 flex-col", className)}>
      <div className="items-center justify-between lg:flex">
        <MainTab
          role="perps-trader-tabs"
          className="scrollbar-hide w-full overflow-scroll border-b lg:w-fit lg:overflow-hidden lg:border-b-0"
          activeTab={tab}
          onChange={(tab) => void setParams({ tab })}
          onClick={() => void setParams({ page: 0, pageSize: 20 })}
          tabs={tabs
            .filter((tab) =>
              protocol === PerpsProtocolKeys.HYPERLIQUID ? true : tab !== "Recent Fills"
            )
            .map((tab) => ({
              value: tab,
              label: tab === "Open Trades" ? `${tab} (${openTradesQuery.data?.total})` : tab,
            }))}
        />
      </div>
      <div className="flex min-h-0 flex-1 p-2 lg:p-0">{renderSelectedTab()}</div>
    </div>
  )
}

export default PerpTraderTabs
