"use client"

import React, { useEffect, useMemo, useState } from "react"
import { flexRender, getCoreRowModel, useReactTable } from "@tanstack/react-table"
import {
  parseAsBoolean,
  parseAsInteger,
  parseAsString,
  parseAsStringLiteral,
  useQueryStates,
} from "nuqs"

import { useTradesQuery } from "@shotgun/hooks/perps"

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
  TableWrapper,
} from "~/components/ui/Table"

import { SortDir, Trade } from "@shotgun/types"
import { PerpsProtocolKeys } from "@shotgun/types/protocols"
import { cn } from "@shotgun/utils"

import { perpsApiBaseUrl } from "~/constants"
import { columns } from "./columns"

const tradesSorting = ["open_block_time", "size"] as const
export type TradesSortType = (typeof tradesSorting)[number]

const getClassname = (id: string) =>
  cn("flex-1", {
    "justify-end": id === "size" || id === "Unr. PnL",
  })

interface Props {
  protocol: PerpsProtocolKeys | null
}

const TopOpenOrdersTable = ({ protocol }: Props) => {
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [selectedTrade, setSelectedTrade] = useState<Trade | null>(null)

  const [{ isOpen, page, pageSize, sortBy, sortDir, tradeId }, setParams] = useQueryStates({
    isOpen: parseAsBoolean.withDefault(true),
    page: parseAsInteger.withDefault(0),
    pageSize: parseAsInteger.withDefault(5),
    sortBy: parseAsStringLiteral(tradesSorting).withDefault("size"),
    sortDir: parseAsStringLiteral(Object.values(SortDir)).withDefault(SortDir.DESC),
    tradeId: parseAsString,
  })

  const { data: tableData, isLoading } = useTradesQuery(perpsApiBaseUrl, {
    tokens: [],
    protocols: protocol ? [protocol] : [],
    isOpen,
    sortBy,
    sortDir,
    limit: pageSize,
    offset: pageSize * page,
  })

  const data = useMemo(() => {
    if (isLoading) {
      return Array(pageSize).fill({}) as Trade[]
    }

    return tableData?.response ?? []
  }, [isLoading, pageSize, tableData])

  const columnsData = useMemo(
    () =>
      isLoading
        ? columns.map((col) => ({
            ...col,
            cell: () => <Skeleton className="h-[34px] w-full lg:h-6" />,
          }))
        : columns,
    [isLoading]
  )

  const table = useReactTable<Trade>({
    data,
    columns: columnsData,
    getCoreRowModel: getCoreRowModel(),
    manualPagination: true,
  })

  // Automatically open the trade details sheet if tradeId is in the URL
  useEffect(() => {
    if (!tradeId || !tableData) return

    const trade = tableData.response.find((trade) => trade.id === tradeId)

    if (trade) {
      setSelectedTrade(trade)
      setIsDialogOpen(true)
    }
  }, [tradeId, tableData])

  const handleRowClick = async (e: React.MouseEvent, trade: Trade) => {
    e.stopPropagation()

    if (isLoading) return

    setSelectedTrade(trade)
    setIsDialogOpen(true)
    await setParams({ tradeId: trade.id })
  }

  const handleDialogClose = async () => {
    setIsDialogOpen(false)
    await setParams({ tradeId: null })
  }

  return (
    <TableWrapper>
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
          onClose={handleDialogClose}
        />
      )}
    </TableWrapper>
  )
}

export default TopOpenOrdersTable
