"use client"

import React, { useCallback, useMemo } from "react"
import { useRouter } from "next/navigation"
import { flexRender, getCoreRowModel, useReactTable } from "@tanstack/react-table"

import { useGetAllFavoritesQuery } from "@shotgun/hooks/favorites"
import { useColumnVisibility } from "~/hooks"

import { Skeleton, Switch } from "~/components/ui"
import {
  HeaderTableRow,
  Table,
  TableBody,
  TableCell,
  TableFallback,
  TableHead,
  TableHeader,
  TableRow,
} from "~/components/ui/Table"

import { TraderType } from "@shotgun/types"
import { SpotTransaction } from "@shotgun/types/spot"
import { cn } from "@shotgun/utils"
import { useSettingsStore } from "@shotgun/zustand"

import useSpotTradingStore from "~/app/trade/spot/useSpotTradingStore"
import { apiBaseUrl } from "~/constants"
import { useIsDesktop } from "~/context/ScreenWidthProvider"
import { env } from "~/env"
import useWebsocketClient from "../../WebsocketClient"
import WebsocketStatusButton from "../WebsocketStatusButton"
import { columns } from "./columns"

export type SpotTradingTradeWithMaxValue = SpotTransaction & {
  maxValue: number
}

const TradesPanel = () => {
  const compactMode = useSettingsStore((s) => s.trading.compactMode)
  const setCompactMode = useSettingsStore((s) => s.actions.setCompactMode)
  const router = useRouter()
  const isDesktop = useIsDesktop()
  const { pause, resume } = useWebsocketClient()

  const { columnVisibility, setColumnVisibility } = useColumnVisibility(
    useCallback(
      () => ({
        Protocols: env.NEXT_PUBLIC_DEV_ENV === "true",
        Size: isDesktop,
        Leverage: isDesktop,
        Health: isDesktop,
        Protocol: isDesktop,
      }),
      [isDesktop]
    )
  )
  const { isPaused } = useWebsocketClient()

  const tableData = useSpotTradingStore((s) => s.transactions)
  const isTokenInfoLoading = useSpotTradingStore((s) => s.isTokenInfoLoading)
  const isTopTradersLoading = useSpotTradingStore((s) => s.isTopTradersLoading)
  const isTopHoldersLoading = useSpotTradingStore((s) => s.isTopHoldersLoading)
  const isTransactionsLoading = useSpotTradingStore((s) => s.isTransactionsLoading)

  const { isLoading: isFavoritesLoading } = useGetAllFavoritesQuery(apiBaseUrl, {
    type: TraderType.SPOT,
  })

  const isLoading =
    isTokenInfoLoading ||
    isFavoritesLoading ||
    isTopTradersLoading ||
    isTopHoldersLoading ||
    isTransactionsLoading

  const maxUSDValue = useMemo(() => {
    return Math.max(...tableData.map((trade) => trade.volume_usd))
  }, [tableData])

  const data = useMemo(() => {
    if (isLoading) {
      return Array(10).fill({}) as SpotTradingTradeWithMaxValue[]
    }

    return tableData.map((trade) => ({ ...trade, maxValue: maxUSDValue }))
  }, [isLoading, maxUSDValue, tableData])

  const columnsData = useMemo(
    () =>
      isLoading
        ? columns.map((col) => ({ ...col, cell: () => <Skeleton className="h-5 w-full" /> }))
        : columns,
    [isLoading]
  )

  const table = useReactTable<SpotTradingTradeWithMaxValue>({
    data,
    columns: columnsData,
    state: { columnVisibility },
    onColumnVisibilityChange: setColumnVisibility,
    getCoreRowModel: getCoreRowModel(),
    manualPagination: true,
  })

  const onMouseUp = (event: React.MouseEvent, wallet: string) => {
    if (event.button === 1) {
      window.open(`/traders/spot/${wallet}`, "_blank")
    }
  }

  const handleClick = (event: React.MouseEvent, wallet: string) => {
    if (event.ctrlKey || event.metaKey) {
      window.open(`/traders/spot/${wallet}`, "_blank")
    } else {
      router.push(`/traders/spot/${wallet}`)
    }
  }

  return (
    <div className="relative flex size-full flex-col overflow-y-auto">
      <div className="flex items-center justify-between gap-2 border-b px-3 py-2.5">
        <span className="flex flex-row items-center gap-2">
          <p>Pool Trades</p>
          <WebsocketStatusButton isPaused={isPaused} />
        </span>
        <div className="flex items-center gap-2">
          <p>Compact</p>
          <Switch checked={compactMode} onCheckedChange={setCompactMode}></Switch>
        </div>
      </div>

      <div className="flex h-full flex-col overflow-y-auto">
        <table className="w-full">
          <TableHeader>
            {table.getHeaderGroups().map((headerGroup) => (
              <HeaderTableRow key={headerGroup.id}>
                {headerGroup.headers.map((header) => (
                  <TableHead
                    key={header.id}
                    sortBy={"time"}
                    header={header}
                    className={cn(
                      "px-2! py-1!",
                      header.id === "time" || header.id === "Type" ? "w-16" : "flex-1",
                      {
                        "justify-end": header.id !== "Amount",
                      }
                    )}
                  />
                ))}
              </HeaderTableRow>
            ))}
          </TableHeader>
        </table>

        <Table onMouseEnter={pause} onMouseLeave={resume}>
          <TableBody>
            {table.getRowModel().rows.length ? (
              table.getRowModel().rows.map((row) => (
                <TableRow
                  key={row.id}
                  className="group relative"
                  onClick={(e) => {
                    e.stopPropagation()
                    handleClick(e, row.original.wallet)
                  }}
                  onMouseUp={(e) => {
                    e.stopPropagation()
                    onMouseUp(e, row.original.wallet)
                  }}
                >
                  {row.getVisibleCells().map((cell, index) => {
                    const isTimeOrType = cell.column.id === "time" || cell.column.id === "Type"
                    const isTrader = cell.column.id === "Trader"
                    const isAmount = cell.column.id === "Amount"
                    const className = cn("px-2! py-1!", {
                      "w-12": isTimeOrType && compactMode,
                      "w-16": isTimeOrType && !compactMode,
                      "flex-[1.5]": isTrader && compactMode,
                      "flex-1": (!isTimeOrType && !isTrader) || (isTrader && !compactMode),
                      "justify-end": !isAmount,
                    })
                    return (
                      <TableCell key={cell.id} className={className}>
                        {index === 0 && (
                          <span
                            style={{
                              width: `${(row.original.volume_usd / row.original.maxValue) * 100}%`,
                            }}
                            className={cn(
                              "pointer-events-none absolute top-0 left-0 h-full bg-gradient-to-r",
                              row.original.kind === "buy"
                                ? "from-positive/[0.01] to-positive/10"
                                : "from-destructive/[0.01] to-destructive/10"
                            )}
                          />
                        )}

                        {flexRender(cell.column.columnDef.cell, cell.getContext())}
                      </TableCell>
                    )
                  })}
                </TableRow>
              ))
            ) : (
              <TableFallback text="No Trades Found" colSpan={columnsData.length} />
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  )
}

export default TradesPanel
