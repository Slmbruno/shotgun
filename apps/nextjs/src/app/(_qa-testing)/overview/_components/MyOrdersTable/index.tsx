"use client"

import React, { useCallback, useEffect, useMemo, useState } from "react"
import { flexRender, getCoreRowModel, useReactTable } from "@tanstack/react-table"
import { parseAsStringLiteral, useQueryState } from "nuqs"

import { useTraderTradesQuery } from "@shotgun/hooks/perps"
import { useColumnVisibility } from "~/hooks"

import PerpsTradeDetailsSheet from "~/app/(traders)/perps/_components/PerpsTradeDetailsSheet"
import { Skeleton } from "~/components/ui"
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

import { SortDir, Trade, TradeStatus } from "@shotgun/types"
import { ProtocolKeys } from "@shotgun/types/protocols"
import { cn } from "@shotgun/utils"
import { useAccountStore } from "@shotgun/zustand"

import { perpsApiBaseUrl } from "~/constants"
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

  const { columnVisibility, setColumnVisibility } = useColumnVisibility(
    useCallback(
      () => ({
        PnL: activeTab === TradeStatus.CLOSE,
        "Unr. PnL": activeTab === TradeStatus.OPEN,
      }),
      [activeTab]
    )
  )

  const activeWallet = useAccountStore((s) => s.activeWallet)

  const { data: tableData, isLoading } = useTraderTradesQuery(perpsApiBaseUrl, {
    address: activeWallet?.address ?? "",
    protocol,
    isOpen: activeTab === TradeStatus.OPEN,
    offset: 0,
    sortDir: SortDir.DESC,
    limit: 20,
  })

  const { openingPositions, closedPositions } = useMemo(() => {
    const openingPositions: Trade[] = []
    const closedPositions: Trade[] = []

    tableData?.response.forEach((trade: Trade) => {
      if (trade.status === TradeStatus.OPEN) {
        openingPositions.push(trade)
      } else {
        closedPositions.push(trade)
      }
    })

    return { openingPositions, closedPositions }
  }, [tableData])

  useEffect(() => {
    const updateTab = async () => {
      if (openingPositions.length === 0 && closedPositions.length > 0) {
        try {
          await setActiveTab(TradeStatus.CLOSE)
        } catch (error) {
          console.error("Failed to set active tab:", error)
        }
      }
    }

    void updateTab()
  }, [openingPositions, closedPositions, setActiveTab])

  const data = useMemo(() => {
    if (isLoading) {
      return Array(8).fill({}) as Trade[]
    }

    return activeTab === TradeStatus.OPEN ? openingPositions : closedPositions
  }, [activeTab, closedPositions, isLoading, openingPositions])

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

  const handleRowClick = (e: React.MouseEvent<HTMLTableRowElement, MouseEvent>, trade: Trade) => {
    e.stopPropagation()

    if (isLoading) return

    setSelectedTrade(trade)
    setIsDialogOpen(true)
  }

  return (
    <div className="flex h-full flex-col">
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
                  header={header}
                  className={cn(header.id === "time" ? "w-12" : "flex-1", {
                    "justify-end":
                      header.id === "size" || header.id === "Unr. PnL" || header.id === "PnL",
                  })}
                />
              ))}
            </HeaderTableRow>
          ))}
        </TableHeader>
      </table>

      <Table>
        <TableBody>
          {table.getRowModel().rows.length ? (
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
        <PerpsTradeDetailsSheet
          key={selectedTrade.id}
          trade={selectedTrade}
          isOpen={isDialogOpen}
          onClose={() => setIsDialogOpen(false)}
        />
      )}
    </div>
  )
}

export default MyOrdersTable
