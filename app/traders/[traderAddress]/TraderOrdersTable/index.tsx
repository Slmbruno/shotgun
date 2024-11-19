"use client"

import React, { useCallback, useEffect, useMemo, useState } from "react"
import { flexRender, getCoreRowModel, useReactTable } from "@tanstack/react-table"
import { parseAsString, parseAsStringLiteral, useQueryStates } from "nuqs"

import { useColumnVisibility, useIsDesktop } from "../../../../hooks"
import { useTraderTradesQuery } from "~/app/orders/hooks"

import TableFallback from "../../../../components/TableFallback"
import { Skeleton, TabSwitch } from "../../../../components/ui"
import {
  HeaderTableRow,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  TableWrapper,
} from "../../../../components/ui/Table"
import TradeDetailsSheet from "../../../orders/components/TradeDetailsSheet"
import { columns } from "~/app/orders/components/OrdersTable/columns"

import { ProtocolKeys } from "../../../../constants/protocols"
import { Trade, TradeStatus } from "../../../../types"
import { cn } from "../../../../utils"

interface Props {
  address: string
  protocol: ProtocolKeys | null
}

const TraderOrdersTable = ({ address, protocol }: Props) => {
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [selectedTrade, setSelectedTrade] = useState<Trade | null>(null)

  const [{ orders: activeTab, tradeId }, setParams] = useQueryStates({
    tradeId: parseAsString,
    orders: parseAsStringLiteral(Object.values(TradeStatus)).withDefault(TradeStatus.OPEN),
  })

  const isDesktop = useIsDesktop()

  const { columnVisibility, setColumnVisibility } = useColumnVisibility(
    useCallback(
      () => ({
        Trader: false,
        Leverage: isDesktop,
        "Paid Fees": isDesktop,
        PnL: activeTab === TradeStatus.CLOSE,
        "Unr. PnL": activeTab === TradeStatus.OPEN,
        "Liq. Price": activeTab === TradeStatus.OPEN && isDesktop,
      }),
      [activeTab, isDesktop]
    )
  )

  const { data: tableData, isLoading } = useTraderTradesQuery(address, protocol)

  const { openingPositions, closedPositions } = useMemo(() => {
    const openingPositions: Trade[] = []
    const closedPositions: Trade[] = []

    tableData?.filter((e) =>
      e.status === "OPEN" ? openingPositions.push(e) : closedPositions.push(e)
    )

    if (openingPositions.length === 0 && closedPositions.length > 0) {
      setParams({ orders: TradeStatus.CLOSE })
    }

    return { openingPositions, closedPositions }
  }, [tableData])

  const data = useMemo<Trade[]>(() => {
    const activeTabData = activeTab === TradeStatus.OPEN ? openingPositions : closedPositions

    return isLoading ? Array(10).fill({}) : activeTabData
  }, [closedPositions, isLoading, openingPositions, activeTab])

  const columnsData = useMemo(
    () => (isLoading ? columns.map((col) => ({ ...col, cell: () => <Skeleton /> })) : columns),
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

  // Automatically open the trade details sheet if tradeId is in the URL
  useEffect(() => {
    if (!tradeId || !tableData) return

    const trade = tableData.find((trade) => trade.id === tradeId)

    if (trade) {
      setSelectedTrade(trade)
      setIsDialogOpen(true)
    }
  }, [tradeId, tableData])

  const handleRowClick = (e: React.MouseEvent<HTMLTableRowElement, MouseEvent>, trade: Trade) => {
    e.stopPropagation()

    if (isLoading) return

    setSelectedTrade(trade)
    setIsDialogOpen(true)
    setParams({ tradeId: trade.id })
  }

  const handleDialogClose = () => {
    setIsDialogOpen(false)
    setParams({ tradeId: null })
  }

  return (
    <div className="mb-8 w-full">
      <div className="flex items-center justify-between px-3 py-2 lg:py-4">
        <h2 className="text-base font-semibold">Orders</h2>

        <TabSwitch
          role="orders"
          className="w-fit"
          activeTab={activeTab}
          onChange={(tab) => setParams({ orders: tab })}
          size={isDesktop ? "medium" : "small"}
          tabs={[
            { value: TradeStatus.OPEN, label: "Open" },
            { value: TradeStatus.CLOSE, label: "Closed" },
          ]}
        />
      </div>

      <TableWrapper className="flex h-[354px] flex-col">
        <table>
          <TableHeader>
            {table.getHeaderGroups().map((headerGroup) => (
              <HeaderTableRow key={headerGroup.id}>
                {headerGroup.headers.map((header) => (
                  <TableHead
                    key={header.id}
                    header={header}
                    className={cn(header.id === "open_block_time" ? "w-12" : "flex-1", {
                      ["justify-end"]: header.id !== "Entry" && header.id !== "Trader",
                    })}
                  />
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
                      className={cn(cell.column.id === "open_block_time" ? "w-12" : "flex-1", {
                        ["justify-end"]: cell.column.id !== "Entry" && cell.column.id !== "Trader",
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
      </TableWrapper>

      {selectedTrade && (
        <TradeDetailsSheet
          trade={selectedTrade}
          isOpen={isDialogOpen}
          onClose={handleDialogClose}
        />
      )}
    </div>
  )
}

export default TraderOrdersTable
