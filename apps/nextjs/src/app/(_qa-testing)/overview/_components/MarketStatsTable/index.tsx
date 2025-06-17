"use client"

import React, { useEffect, useMemo, useState } from "react"
import { flexRender, getCoreRowModel, useReactTable } from "@tanstack/react-table"
import { parseAsString, useQueryStates } from "nuqs" // Assuming nuqs for query param parsing

import { useGlobalStatsAggregatedQuery } from "~/app/(_qa-testing)/markets/_hooks"

import { MarketsSheet } from "~/app/(_qa-testing)/markets/_components"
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
  TableWrapper,
} from "~/components/ui/Table"

import { MarketGlobalStats } from "@shotgun/types"
import { PerpsProtocolKeys } from "@shotgun/types/protocols"
import { cn } from "@shotgun/utils"

import { columns } from "./columns"

type Props = {
  protocol: PerpsProtocolKeys | null
}

const MarketStatsTable = ({ protocol }: Props) => {
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [selectedRow, setSelectedRow] = useState<MarketGlobalStats | null>(null)

  const { data: tableData, isLoading } = useGlobalStatsAggregatedQuery({
    tokens: [],
    protocols: protocol ? [protocol] : [],
    aggregateBy: "TOKEN",
  })

  const [{ marketTokenId }, setParams] = useQueryStates({ marketTokenId: parseAsString })

  const columnsData = useMemo(
    () =>
      isLoading
        ? columns.map((col) => ({ ...col, cell: () => <Skeleton className="h-10 w-full" /> }))
        : columns,
    [isLoading]
  )

  const data = useMemo(() => {
    if (isLoading) {
      return Array(5).fill({}) as MarketGlobalStats[]
    }

    return (tableData ?? [])
      .sort((a, b) => {
        const openInterestA = a.long_total_volume + a.short_total_volume
        const openInterestB = b.long_total_volume + b.short_total_volume

        return openInterestB - openInterestA
      })
      .slice(0, 5)
  }, [isLoading, tableData])

  const table = useReactTable<MarketGlobalStats>({
    data,
    columns: columnsData,
    getCoreRowModel: getCoreRowModel(),
    debugTable: true,
    manualPagination: true,
  })

  // Automatically open the MarketsSheet if marketId exists in URL
  useEffect(() => {
    if (marketTokenId && tableData) {
      const market = tableData.find(
        (mkt) => mkt.aggregate_by === "TOKEN" && mkt.token.denom === marketTokenId
      )

      if (market) {
        setSelectedRow(market)
        setIsDialogOpen(true)
      }
    }
  }, [marketTokenId, tableData])

  const handleRowClick = async (
    e: React.MouseEvent<HTMLTableRowElement, MouseEvent>,
    data: MarketGlobalStats
  ) => {
    e.stopPropagation()

    if (isLoading) return

    setSelectedRow(data)
    setIsDialogOpen(true)

    if (data.aggregate_by === "TOKEN") {
      await setParams({ marketTokenId: data.token.denom })
    }
  }

  const handleDialogClose = async () => {
    setIsDialogOpen(false)
    await setParams({ marketTokenId: null })
  }

  return (
    <TableWrapper>
      <Table>
        <TableHeader>
          {table.getHeaderGroups().map(({ headers, id }) => (
            <HeaderTableRow key={id}>
              {headers.map((header) => (
                <TableHead
                  key={header.id}
                  header={header}
                  className={cn("flex-1", {
                    ["justify-end"]:
                      header.id === "OI" || header.id === "Funding" || header.id === "Sentiment",
                  })}
                />
              ))}
            </HeaderTableRow>
          ))}
        </TableHeader>

        <TableBody>
          {table.getRowModel().rows.length ? (
            table.getRowModel().rows.map((row) => (
              <TableRow key={row.id} onClick={(e) => handleRowClick(e, row.original)}>
                {row.getVisibleCells().map((cell) => (
                  <TableCell
                    key={cell.id}
                    className={cn("flex-1", {
                      ["justify-end"]:
                        cell.column.id === "OI" ||
                        cell.column.id === "Funding" ||
                        cell.column.id === "Sentiment",
                    })}
                  >
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </TableCell>
                ))}
              </TableRow>
            ))
          ) : (
            <TableFallback colSpan={columns.length} />
          )}
        </TableBody>
      </Table>

      {selectedRow && (
        <MarketsSheet data={selectedRow} isOpen={isDialogOpen} onClose={handleDialogClose} />
      )}
    </TableWrapper>
  )
}

export default MarketStatsTable
