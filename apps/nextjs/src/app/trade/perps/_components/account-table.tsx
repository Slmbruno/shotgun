// we extracted this to a hook just to be able to get the type

import React, { useEffect, useMemo, useState } from "react"
import * as hl from "@nktkas/hyperliquid"

import { useHyperliquidAddressWithFallback } from "../_hooks"
import { useGetUserAccountQuery } from "@shotgun/hooks/account"

import FundingHistoryTable from "~/app/trade/perps/_components/FundingHistoryTable"
import LimitOrdersTable from "~/app/trade/perps/_components/LimitOrdersTable"
import PositionsTable from "~/app/trade/perps/_components/PositionsTable"
import RecentFillsTable from "~/app/trade/perps/_components/RecentFillsTable"
import ClosedTradesTable from "~/app/traders/perps/[address]/[protocol]/_components/ClosedTradesTable"
import LoginDialog from "~/components/LoginDialog"
import MainTab from "~/components/MainTab"
import { TableWrapper } from "~/components/ui/Table"

import { PerpsProtocolKeys } from "@shotgun/types/protocols"
import { cn } from "@shotgun/utils"

import { useHyperliquidStore } from "~/app/trade/perps/hyperliquid-store"
import { subscriptionClient } from "~/app/trade/perps/utils"
import { apiBaseUrl } from "~/constants"

// maybe its better to explicity define the type
const useComputePositions = (webData2?: hl.WsWebData2 | null) => {
  return useMemo(() => {
    const coinOrderMap: Record<string, hl.FrontendOrder[]> = {}

    webData2?.openOrders
      .filter((order) => order.isPositionTpsl)
      .forEach((order) => {
        coinOrderMap[order.coin] = [...(coinOrderMap[order.coin] ?? []), order]
      })

    return (
      webData2?.clearinghouseState.assetPositions.map((entry) => {
        const tpSlOrders = coinOrderMap[entry.position.coin] ?? []

        // TODO: there is some room for improvement here
        // we could probably have a map of asset name and metadata for easier access
        // for now this is "fine"
        const assetIndex = webData2.meta.universe.findIndex((a) => a.name === entry.position.coin)
        const assetCtx = webData2.assetCtxs[assetIndex]

        return {
          ...entry,
          markPrice: assetCtx?.markPx ?? "0",
          // match either 'Take Profit Market' or 'Take Profit Limit'
          takeProfit: tpSlOrders.find((order) => order.orderType.includes("Take Profit")) ?? null,
          // match either 'Stop Market' or 'Stop Limit'
          stopLoss: tpSlOrders.find((order) => order.orderType.includes("Stop")) ?? null,
        }
      }) ?? []
    )
  }, [webData2])
}

export type ComputedPosition = ReturnType<typeof useComputePositions>[number]

const tableTabs = [
  {
    key: "openPositions",
    label: "Your Open Trades",
  },
  {
    key: "limitOrders",
    label: "Limit Orders",
  },
  {
    key: "recentFills",
    label: "Recent Fills",
  },
  {
    key: "closedTrades",
    label: "Closed Trades",
  },
  {
    key: "fundingHistory",
    label: "Funding History",
  },
  // TODO: add more tabs and relevant data
  // {
  //   key: "topOpenPositions",
  //   label: "Top Open Positions",
  // },
] as const
type TableTab = (typeof tableTabs)[number]["key"]

const AccountTable = ({ onAssetClick }: { onAssetClick?: (asset: string) => void }) => {
  const [activeTableTab, setActiveTableTab] = useState<TableTab>(tableTabs[0].key)

  const userFills = useHyperliquidStore((state) => state.userFills)
  const userFundings = useHyperliquidStore((state) => state.userFundings)
  const setUserFills = useHyperliquidStore((state) => state.actions.setUserFills)
  const setUserFundings = useHyperliquidStore((state) => state.actions.setUserFundings)

  const accountQuery = useGetUserAccountQuery(apiBaseUrl)
  const userAddress = useHyperliquidAddressWithFallback()

  const webData2 = useHyperliquidStore((state) => state.webData2)

  useEffect(() => {
    const sub = subscriptionClient.userFills({ user: userAddress }, (data) => {
      setUserFills(data)
    })

    return () => {
      void sub.then((sub) => sub.unsubscribe())
    }
  }, [setUserFills, userAddress])

  useEffect(() => {
    const sub = subscriptionClient.userFundings({ user: userAddress }, (data) => {
      setUserFundings(data)
    })

    return () => {
      void sub.then((sub) => sub.unsubscribe())
    }
  }, [setUserFundings, userAddress])

  const computedPositions = useComputePositions(webData2)

  if (!accountQuery.data) {
    //todo: check if this is necessary
    return (
      <div
        className={cn(
          "flex h-full flex-1 items-center justify-center",
          "lg:mt-6 lg:h-auto lg:flex-initial"
        )}
      >
        <div className="text-center">
          <p className="mb-4">Please connect your wallet to start trading</p>
          <LoginDialog />
        </div>
      </div>
    )
  }

  return (
    <TableWrapper className="flex min-h-0 flex-1 flex-col">
      <div className="flex items-center justify-between border-b pr-2">
        <MainTab
          role="ordersFilter"
          activeTab={activeTableTab}
          className="scrollbar-hide w-full overflow-scroll lg:w-fit"
          onChange={setActiveTableTab}
          tabs={tableTabs.map((tab) => {
            let label = tab.label

            if (tab.key === "openPositions" && webData2?.clearinghouseState) {
              label += ` (${webData2.clearinghouseState.assetPositions.length})`
            }

            if (tab.key === "limitOrders" && webData2?.clearinghouseState) {
              label += ` (${webData2.openOrders.length})`
            }

            return { value: tab.key, label }
          })}
        />
      </div>

      {activeTableTab === "openPositions" && (
        <PositionsTable data={computedPositions} onAssetClick={onAssetClick} />
      )}
      {activeTableTab === "limitOrders" && <LimitOrdersTable data={webData2?.openOrders} />}
      {activeTableTab === "recentFills" && <RecentFillsTable data={userFills?.fills} />}
      {activeTableTab === "closedTrades" && (
        <ClosedTradesTable address={userAddress} protocol={PerpsProtocolKeys.HYPERLIQUID} />
      )}
      {activeTableTab === "fundingHistory" && <FundingHistoryTable data={userFundings?.fundings} />}
    </TableWrapper>
  )
}

// TODO: wrapped this in memo just to avoid transitions with underline tab
// this could be avoided by better composition but not mandatory for now
export default React.memo(AccountTable)
