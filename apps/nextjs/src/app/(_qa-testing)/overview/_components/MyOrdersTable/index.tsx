"use client"

import React, { useCallback, useEffect, useMemo, useState } from "react"
import { flexRender, getCoreRowModel, useReactTable } from "@tanstack/react-table"
import { parseAsStringLiteral, useQueryState } from "nuqs"

import { useTraderTradesQuery } from "@shotgun/hooks/perps"
import { useColumnVisibility } from "~/hooks"

import PerpsTradeDetailsSheet from "~/app/traders/perps/_components/PerpsTradeDetailsSheet"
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

import { SortDir, Trade, TradeStatus } from "@shotgun/types"
import { PerpsProtocolKeys } from "@shotgun/types/protocols"
import { cn } from "@shotgun/utils"
import { useAccountStore } from "@shotgun/zustand"

import { perpsApiBaseUrl } from "~/constants"
import { columns } from "./columns"

const getClassname = (id: string) =>
  cn(id === "time" ? "w-12" : "flex-1", {
    "justify-end": id === "size" || id === "Unr. PnL" || id === "PnL",
  })

type Props = {
  protocol: PerpsProtocolKeys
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

  const activeWallets = useAccountStore((s) => s.activeWallets)

  const { data: tableData, isLoading } = useTraderTradesQuery(perpsApiBaseUrl, {
    address: activeWallets[0] ?? "",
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
    manualPagination: true,
  })

  const handleRowClick = (e: React.MouseEvent, trade: Trade) => {
    e.stopPropagation()

    if (isLoading) return

    setSelectedTrade(trade)
    setIsDialogOpen(true)
  }

  return (
    <div className="flex h-full flex-col">
      <Table>
        <TableHeader>
          {table.getHeaderGroups().map((headerGroup) => (
            <TableHeaderRow key={headerGroup.id}>
              {headerGroup.headers.map((header) => (
                <TableHead key={header.id} header={header} className={getClassname(header.id)} />
              ))}
            </TableHeaderRow>
          ))}
        </TableHeader>

        <TableBodyWrapper>
          <TableBody>
            <TableBodyContent>
              {table.getRowModel().rows.length ? (
                table.getRowModel().rows.map((row) => (
                  <TableBodyRow key={row.id} onClick={(e) => handleRowClick(e, row.original)}>
                    {row.getVisibleCells().map((cell) => (
                      <TableCell key={cell.id} className={getClassname(cell.column.id)}>
                        {flexRender(cell.column.columnDef.cell, cell.getContext())}
                      </TableCell>
                    ))}
                  </TableBodyRow>
                ))
              ) : (
                <TableFallback />
              )}
            </TableBodyContent>
          </TableBody>
        </TableBodyWrapper>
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
