"use client"

import React, { useEffect, useMemo, useState } from "react"
import { flexRender, getCoreRowModel, useReactTable, VisibilityState } from "@tanstack/react-table"
import { parseAsStringLiteral, useQueryState } from "nuqs"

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
} from "../../../../components/ui/Table"
import { ProtocolKeys } from "../../../../constants/protocols"
import { useIsDesktop } from "../../../../hooks"
import { useTraderTradesQuery } from "../../../../hooks/queries"
import { Trade, TradeStatus } from "../../../../types"
import { cn } from "../../../../utils"
import TradeDetailsSheet from "../../../orders/components/TradeDetailsSheet"
import { columns } from "./columns"

interface Props {
  address: string
  protocol: ProtocolKeys | null
}

const TraderOrdersTable = ({ address, protocol }: Props) => {
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [selectedTrade, setSelectedTrade] = useState<Trade | null>(null)

  const [activeTab, setActiveTab] = useQueryState(
    "orders",
    parseAsStringLiteral(Object.values(TradeStatus)).withDefault(TradeStatus.OPEN)
  )

  const isDesktop = useIsDesktop()

  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>({
    Protocol: isDesktop,
    Leverage: isDesktop,
    "Paid Fees": isDesktop,
    PnL: activeTab === TradeStatus.CLOSE,
    "Unr. PnL": activeTab === TradeStatus.OPEN,
    "Liq. Price": activeTab === TradeStatus.OPEN && isDesktop,
  })

  const { data: tableData, isLoading } = useTraderTradesQuery(address, protocol)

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

  useEffect(() => {
    setColumnVisibility({
      Protocol: isDesktop,
      Leverage: isDesktop,
      "Paid Fees": isDesktop,
      PnL: activeTab === TradeStatus.CLOSE,
      "Unr. PnL": activeTab === TradeStatus.OPEN,
      "Liq. Price": activeTab === TradeStatus.OPEN && isDesktop,
    })
  }, [activeTab, isDesktop])

  const handleRowClick = (e: React.MouseEvent<HTMLTableRowElement, MouseEvent>, trade: Trade) => {
    e.stopPropagation()

    if (isLoading) return

    setSelectedTrade(trade)
    setIsDialogOpen(true)
  }

  return (
    <div className="mb-8 w-full">
      <div className="flex items-center justify-between px-3 py-2 lg:py-4">
        <h2 className="text-base font-semibold">Orders</h2>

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

      <div className="flex h-[354px] flex-col">
        <table>
          <TableHeader>
            {table.getHeaderGroups().map((headerGroup) => (
              <HeaderTableRow key={headerGroup.id}>
                {headerGroup.headers.map((header) => (
                  <TableHead
                    key={header.id}
                    colSpan={header.colSpan}
                    className={cn("flex-1", {
                      ["justify-end"]:
                        header.id === "PnL" ||
                        header.id === "Size" ||
                        header.id === "Leverage" ||
                        header.id === "Unr. PnL" ||
                        header.id === "Paid Fees" ||
                        header.id === "Liq. Price",
                    })}
                  >
                    {header.isPlaceholder ? null : (
                      <>{flexRender(header.column.columnDef.header, header.getContext())}</>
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
                      className={cn("flex-1", {
                        ["justify-end"]:
                          cell.column.id === "PnL" ||
                          cell.column.id === "Size" ||
                          cell.column.id === "Leverage" ||
                          cell.column.id === "Unr. PnL" ||
                          cell.column.id === "Paid Fees" ||
                          cell.column.id === "Liq. Price",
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
      </div>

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

export default TraderOrdersTable
