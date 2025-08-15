"use client"

import React, { useEffect, useMemo } from "react"
import { useParams, usePathname } from "next/navigation"

import usePerpTraderParams from "../_hooks/usePerpTraderParams"
import { useTraderActivityFeedQuery } from "../../../_hooks"
import { useTraderTradesQuery } from "@shotgun/hooks/perps"
import { useHyperliquidQuery } from "@shotgun/hooks/perps/hyperliquid"

import { ActivityFeed } from "../../../_components"
import Loader from "~/components/Loader"
import MainTab from "~/components/MainTab"
import { TableWrapper } from "~/components/ui/Table"

import { SortDir } from "@shotgun/types"
import { PerpsProtocolKeys } from "@shotgun/types/protocols"
import { cn } from "@shotgun/utils"

import { perpsApiBaseUrl } from "~/constants"
import { env } from "~/env"
import OpenOrdersTable from "./OpenOrdersTable"
import OrdersHistoryTable from "./OrdersHistoryTable"

const PerpTraderTabs = () => {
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
    const tabs = ["Open Orders", "Order History"]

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
    const targetTab = shouldBeOpenOrders ? "Open Orders" : "Order History"

    void setParams({ tab: targetTab })
  }, [openTradesQuery.data, tab, isLoading])

  const renderSelectedTab = () => {
    if (!tab) {
      return <Loader contained />
    }

    switch (tab) {
      case "Open Orders":
        return <OpenOrdersTable address={address} protocol={protocol} />
      case "Order History":
        return <OrdersHistoryTable address={address} protocol={protocol} />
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
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="mb-3 hidden items-center justify-between lg:flex">
        <MainTab
          role="perps-trader-tab"
          className="scrollbar-hide w-full overflow-scroll lg:w-fit"
          activeTab={tab}
          onChange={(tab) => void setParams({ tab })}
          onClick={() => void setParams({ page: 0, pageSize: 20 })}
          tabs={tabs.map((tab) => ({
            value: tab,
            label: tab === "Open Orders" ? `${tab} (${openTradesQuery.data?.total})` : tab,
          }))}
        />
      </div>

      <TableWrapper>{renderSelectedTab()}</TableWrapper>

      <div className="bg-background inset-x-0 bottom-0 z-50 flex justify-between border-t lg:hidden">
        <button
          className={cn(
            "inline-flex h-12 flex-1 items-center justify-center gap-x-2",
            tab === "Open Orders" && "text-primary"
          )}
          onClick={() => setParams({ tab: "Open Orders" })}
        >
          Open Orders
        </button>

        <button
          className={cn(
            "inline-flex h-12 flex-1 items-center justify-center gap-x-2",
            tab === "Order History" && "text-primary"
          )}
          onClick={() => setParams({ tab: "Order History" })}
        >
          Order History
        </button>
      </div>
    </div>
  )
}

export default PerpTraderTabs
