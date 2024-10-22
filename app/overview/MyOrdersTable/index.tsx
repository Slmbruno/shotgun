"use client"

import React, { useEffect, useMemo, useState } from "react"
import { flexRender, getCoreRowModel, useReactTable, VisibilityState } from "@tanstack/react-table"
import { parseAsStringLiteral, useQueryState } from "nuqs"

import PerpsSwitch from "../../../components/PerpsSwitch"
import TableFallback from "../../../components/TableFallback"
import { Skeleton, TabSwitch } from "../../../components/ui"
import {
  HeaderTableRow,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../../../components/ui/Table"
import { ProtocolKeys } from "../../../constants/protocols"
import { useIsDesktop } from "../../../hooks"
import { useTraderTradesQuery } from "../../../hooks/queries"
import { useSettingsStore } from "../../../stores"
import { Trade, TradeStatus } from "../../../types"
import { cn } from "../../../utils"
import TradeDetailsSheet from "../../orders/components/TradeDetailsSheet"
import { columns } from "./columns"

type Props = {
  protocol: ProtocolKeys | null
}

const MyOrdersTable = ({ protocol }: Props) => {
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [selectedTrade, setSelectedTrade] = useState<Trade | null>(null)

  const [activeTab, setActiveTab] = useQueryState(
    "orders",
    parseAsStringLiteral(Object.values(TradeStatus)).withDefault(TradeStatus.OPEN)
  )
  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>({
    PnL: activeTab === TradeStatus.CLOSE,
    "Unr. PnL": activeTab === TradeStatus.OPEN,
  })

  const isDesktop = useIsDesktop()
  const wallet = useSettingsStore((s) => s.wallet)

  const { data: tableData, isLoading } = useTraderTradesQuery(wallet?.address || "", protocol)

  const { openingPositions, closedPositions } = useMemo(() => {
    const openingPositions: Trade[] = []
    const closedPositions: Trade[] = []

    tableData?.filter((e) =>
      e.status === "OPEN" ? openingPositions.push(e) : closedPositions.push(e)
    )

    if (openingPositions.length === 0 && closedPositions.length > 0) {
      setActiveTab(TradeStatus.CLOSE)
    }

    return { openingPositions, closedPositions }
  }, [setActiveTab, tableData])

  const data = useMemo<Trade[]>(() => {
    const activeTabData = activeTab === TradeStatus.OPEN ? openingPositions : closedPositions

    return isLoading ? Array(8).fill({}) : activeTabData
  }, [closedPositions, isLoading, openingPositions, activeTab])

  const columnsData = useMemo(
    () =>
      isLoading
        ? columns.map((col) => ({ ...col, cell: () => <Skeleton className="h-5 w-full" /> }))
        : columns,
    [isLoading]
  )

  const table = useReactTable<Trade>({
    data,
    columns: columnsData,
    state: { columnVisibility },
    getCoreRowModel: getCoreRowModel(),
    onColumnVisibilityChange: setColumnVisibility,
    debugTable: true,
    manualPagination: true,
  })

  useEffect(
    () =>
      setColumnVisibility({
        PnL: activeTab === TradeStatus.CLOSE,
        "Unr. PnL": activeTab === TradeStatus.OPEN,
      }),
    [activeTab]
  )

  const handleRowClick = (e: React.MouseEvent<HTMLTableRowElement, MouseEvent>, trade: Trade) => {
    e.stopPropagation()

    if (isLoading) return

    setSelectedTrade(trade)
    setIsDialogOpen(true)
  }

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between px-4 py-3">
        <PerpsSwitch />

        <TabSwitch
          role="orders"
          className="w-fit"
          activeTab={activeTab}
          onChange={setActiveTab}
          size={isDesktop ? "medium" : "small"}
          tabs={[
            { value: TradeStatus.OPEN, label: "Open" },
            { value: TradeStatus.CLOSE, label: "Closed" },
          ]}
        />
      </div>
      {/* <div className="flex gap-2 border-b border-border-background p-3">
        {tabs.map((tab) => (
          <TabButton key={tab} active={activeTab === tab} onClick={() => setActiveTab(tab)}>
            {tab}
          </TabButton>
        ))}
      </div> */}

      <table>
        <TableHeader>
          {table.getHeaderGroups().map((headerGroup) => (
            <HeaderTableRow key={headerGroup.id}>
              {headerGroup.headers.map((header) => (
                <TableHead
                  key={header.id}
                  colSpan={header.colSpan}
                  className={cn(header.id === "time" ? "w-12" : "flex-1", {
                    "justify-end":
                      header.id === "size" || header.id === "Unr. PnL" || header.id === "PnL",
                  })}
                >
                  {!header.isPlaceholder && (
                    <div
                      className={cn(
                        "flex items-center gap-1 truncate",
                        header.column.getCanSort()
                          ? "cursor-pointer select-none hover:text-text"
                          : "pointer-events-none"
                      )}
                    >
                      {flexRender(header.column.columnDef.header, header.getContext())}
                    </div>
                  )}
                </TableHead>
              ))}
            </HeaderTableRow>
          ))}
        </TableHeader>
      </table>
      <Table>
        <TableBody>
          {table.getRowModel().rows?.length ? (
            table.getRowModel().rows.map((row) => (
              <TableRow key={row.id} onClick={(e) => handleRowClick(e, row.original)}>
                {row.getVisibleCells().map((cell) => (
                  <TableCell
                    key={cell.id}
                    className={cn(cell.column.id === "time" ? "w-12" : "flex-1", {
                      "justify-end":
                        cell.column.id === "size" ||
                        cell.column.id === "Unr. PnL" ||
                        cell.column.id === "PnL",
                    })}
                  >
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </TableCell>
                ))}
              </TableRow>
            ))
          ) : (
            <TableFallback colSpan={columnsData.length} />
          )}
        </TableBody>
      </Table>

      {selectedTrade && (
        <TradeDetailsSheet
          trade={selectedTrade}
          isOpen={isDialogOpen}
          onClose={() => setIsDialogOpen(false)}
        />
      )}
    </div>
  )
}

export default MyOrdersTable
