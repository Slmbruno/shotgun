"use client"

import React, { useCallback, useMemo, useRef, useState } from "react"
import { useRouter } from "next/navigation"
import { flexRender, getCoreRowModel, useReactTable } from "@tanstack/react-table"
import { useVirtualizer } from "@tanstack/react-virtual"
import { ChefHat, Star, UserCircle } from "lucide-react"

import { SpotTradingTradeWithMaxValue, useTradesData } from "../../_hooks/useTradesData"
import { useColumnVisibility } from "~/hooks"

import { Skeleton } from "~/components/ui"
import {
  Table,
  TableBody,
  TableBodyContent,
  TableBodyRow,
  TableBodyWrapper,
  TableCell,
  TableFallback,
  TableHead,
  TableHeader,
  TableHeaderRow,
} from "~/components/ui/Table"
import { Tooltip, TooltipContent, TooltipTrigger } from "~/components/ui/Tooltip"

import { OrderType } from "@shotgun/types/execution"
import { cn } from "@shotgun/utils"

import { useIsDesktop } from "~/context/ScreenWidthProvider"
import { env } from "~/env"
import useWebsocketClient from "../../WebsocketClient"
import { TradesFilter } from "../AllTradesTable"
import TradesPanelToggle from "../TradesPanelToggle"
import WebsocketStatusButton from "../WebsocketStatusButton"
import { columns } from "./columns"

function getClassname(id: string, compactMode: boolean) {
  const isTimeOrType = id === "time" || id === "Type"
  const isTrader = id === "Trader"

  return cn("px-2! py-1!", {
    "w-12": isTimeOrType && compactMode,
    "w-16": isTimeOrType && !compactMode,
    "flex-[1.5]": isTrader && compactMode,
    "flex-1": (!isTimeOrType && !isTrader) || (isTrader && !compactMode),
    "justify-end": id === "time",
  })
}

const TradesPanel = () => {
  const [filter, setFilter] = useState<TradesFilter>(null)

  const compactMode = /*  useSettingsStore((s) => s.trading.compactMode) */ true

  const containerRef = useRef(null)

  const router = useRouter()
  const isDesktop = useIsDesktop()
  const { pause, resume, isPaused } = useWebsocketClient()

  const { data, isLoading } = useTradesData(filter)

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

  const columnsData = useMemo(
    () =>
      isLoading
        ? columns.map((col) => ({ ...col, cell: () => <Skeleton className="h-4 w-full" /> }))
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

  const { rows } = table.getRowModel()

  const rowVirtualizer = useVirtualizer({
    count: rows.length,
    estimateSize: () => 24, //estimate row height for accurate scrollbar dragging
    getScrollElement: () => containerRef.current,
    //measure dynamic row height, except in firefox because it measures table border height incorrectl´´
    measureElement:
      typeof window !== "undefined" && !navigator.userAgent.includes("Firefox")
        ? (element) => element.getBoundingClientRect().height
        : undefined,
    overscan: 8,
  })

  const onMouseUp = (event: React.MouseEvent, wallet: string) => {
    if (event.button === 1) {
      event.stopPropagation()
      window.open(`/traders/spot/${wallet}`, "_blank")
    }
  }

  const handleClick = (event: React.MouseEvent, wallet: string) => {
    event.stopPropagation()

    if (event.ctrlKey || event.metaKey) {
      window.open(`/traders/spot/${wallet}`, "_blank")
    } else {
      router.push(`/traders/spot/${wallet}`)
    }
  }

  const bodyHeight = rowVirtualizer.getTotalSize()

  return (
    <div className="relative flex size-full flex-col overflow-y-auto">
      <div className="flex items-center justify-between gap-2 border-b px-3 py-2.5">
        <span className="flex flex-row items-center gap-2">
          <p className="text-xs whitespace-nowrap">Pool Trades</p>
          <WebsocketStatusButton isPaused={isPaused} />
        </span>

        <div className="flex items-center gap-1">
          {/* <Switch checked={compactMode} onCheckedChange={setCompactMode}></Switch> */}

          <Tooltip>
            <TooltipTrigger asChild>
              <button
                onClick={() => setFilter((prev) => (prev === "favorites" ? null : "favorites"))}
                className={cn(
                  "hover:bg-accent text-foreground-secondary hover:text-foreground flex h-5 items-center gap-1 rounded p-1",
                  { "text-primary!": filter === "favorites" }
                )}
              >
                <Star className="size-3" /> Fav
              </button>
            </TooltipTrigger>
            <TooltipContent>Favorites</TooltipContent>
          </Tooltip>

          <button
            onClick={() => setFilter((prev) => (prev === "dev" ? null : "dev"))}
            className={cn(
              "hover:bg-accent text-foreground-secondary hover:text-foreground flex h-5 items-center gap-1 rounded p-1",
              { "text-primary!": filter === "dev" }
            )}
          >
            <ChefHat className="size-3" /> Dev
          </button>

          <button
            onClick={() => setFilter((prev) => (prev === "you" ? null : "you"))}
            className={cn(
              "hover:bg-accent text-foreground-secondary hover:text-foreground flex h-5 items-center gap-1 rounded p-1",
              { "text-primary!": filter === "you" }
            )}
          >
            <UserCircle className="size-3" /> You
          </button>

          <TradesPanelToggle />
        </div>
      </div>

      <Table className="relative">
        <TableHeader className="min-w-[309px]!">
          {table.getHeaderGroups().map((headerGroup) => (
            <TableHeaderRow key={headerGroup.id}>
              {headerGroup.headers.map((header) => (
                <TableHead
                  key={header.id}
                  sortBy={"time"}
                  header={header}
                  className={getClassname(header.id, compactMode)}
                />
              ))}
            </TableHeaderRow>
          ))}
        </TableHeader>

        <TableBodyWrapper onMouseEnter={pause} onMouseLeave={resume}>
          <TableBody ref={containerRef} className="min-w-[309px]!">
            <TableBodyContent style={{ height: bodyHeight ? `${bodyHeight}px` : "100%" }}>
              {rowVirtualizer.getVirtualItems().length ? (
                rowVirtualizer.getVirtualItems().map((virtualRow) => {
                  const row = rows[virtualRow.index]!

                  return (
                    <TableBodyRow
                      key={row.id}
                      data-index={virtualRow.index}
                      ref={(node) => rowVirtualizer.measureElement(node)}
                      className={cn("group absolute border-none!", {
                        "bg-border-subtle/20": virtualRow.index % 2 !== 0,
                      })}
                      style={{ transform: `translateY(${virtualRow.start}px)` }}
                      onClick={(e) => handleClick(e, row.original.wallet)}
                      onMouseUp={(e) => onMouseUp(e, row.original.wallet)}
                    >
                      {row.getVisibleCells().map((cell, index) => {
                        return (
                          <TableCell
                            key={cell.id}
                            className={getClassname(cell.column.id, compactMode)}
                          >
                            {index === 0 && (
                              <span
                                style={{
                                  width: `${"volume" in row.original ? (row.original.volume.usd / row.original.maxValue) * 100 : 0}%`,
                                }}
                                className={cn(
                                  "pointer-events-none absolute top-0 left-0 h-full bg-gradient-to-r",
                                  row.original.kind === OrderType.BUY
                                    ? "from-positive/[0.01] to-positive/10"
                                    : "from-destructive/[0.01] to-destructive/10"
                                )}
                              />
                            )}

                            {flexRender(cell.column.columnDef.cell, cell.getContext())}
                          </TableCell>
                        )
                      })}
                    </TableBodyRow>
                  )
                })
              ) : (
                <TableFallback text="No Trades Found" />
              )}
            </TableBodyContent>
          </TableBody>
        </TableBodyWrapper>
      </Table>
    </div>
  )
}

export default TradesPanel
