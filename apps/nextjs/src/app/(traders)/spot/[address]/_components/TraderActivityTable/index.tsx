"use client"

import React, { useCallback, useMemo, useState } from "react"
import { useParams } from "next/navigation"
import { flexRender, getCoreRowModel, useReactTable } from "@tanstack/react-table"
import { parseAsInteger, parseAsString, useQueryStates } from "nuqs"

import { useTradeActivityQuery } from "@shotgun/hooks/spot"
import { useColumnVisibility } from "~/hooks"

import { Skeleton } from "~/components/ui"
import {
  HeaderTableRow,
  Table,
  TableBody,
  TableCell,
  TableFallback,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
  TableWrapper,
} from "~/components/ui/Table"

import { ChainKeys } from "@shotgun/types/chains"
import { TradeActivity } from "@shotgun/types/spot"
import { cn } from "@shotgun/utils"

import { spotApiBaseUrl } from "~/constants"
import { env } from "~/env"
import SpotTradeDetailsSheet from "../TokenPerformanceTable/SpotTradeDetailsSheet"
import { columns } from "./columns"
import mockdata from "./mockdata.json"

const TraderActivityTable = ({ trader = false }: { trader?: boolean }) => {
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [selectedSpot, setSelectedSpot] = useState<TradeActivity | null>(null)

  const { address } = useParams<{ address: string }>()

  const [{ page, pageSize }, setParams] = useQueryStates({
    page: parseAsInteger.withDefault(0),
    pageSize: parseAsInteger.withDefault(20),
    spotAddress: parseAsString,
  })

  const { columnVisibility, setColumnVisibility } = useColumnVisibility(
    useCallback(
      () => ({
        Trader: trader,
        Actions: env.NEXT_PUBLIC_QA_TESTING === "true",
      }),
      [trader]
    )
  )

  const { data: apiData, isLoading } = useTradeActivityQuery(spotApiBaseUrl, {
    chain: ChainKeys.SOLANA,
    offset: page,
    limit: pageSize,
    walletAddress: address,
  })

  const data = useMemo(() => {
    if (env.NEXT_PUBLIC_DEV_ENV !== "true") {
      return mockdata as unknown as TradeActivity[]
    }

    if (isLoading) {
      return Array(pageSize).fill({}) as TradeActivity[]
    }

    return apiData ?? []
  }, [apiData, isLoading, pageSize])

  const columnsData = useMemo(
    () =>
      isLoading
        ? columns.map((col) => ({ ...col, cell: () => <Skeleton className="h-8 w-full" /> }))
        : columns,
    [isLoading]
  )

  const table = useReactTable<TradeActivity>({
    data,
    columns: columnsData,
    state: { columnVisibility },
    onColumnVisibilityChange: setColumnVisibility,
    getCoreRowModel: getCoreRowModel(),
    debugTable: true,
    manualPagination: true,
  })

  const handleRowClick = async (
    e: React.MouseEvent<HTMLTableRowElement, MouseEvent>,
    spot: TradeActivity
  ) => {
    e.stopPropagation()

    if (isLoading) return

    setSelectedSpot(spot)
    setIsDialogOpen(true)
    await setParams({ spotAddress: spot.token.token_address })
  }

  const handleDialogClose = async () => {
    setIsDialogOpen(false)
    await setParams({ spotAddress: null })
  }

  return (
    <TableWrapper>
      <table>
        <TableHeader>
          {table.getHeaderGroups().map((headerGroup) => (
            <HeaderTableRow key={headerGroup.id}>
              {headerGroup.headers.map((header) => (
                <TableHead
                  key={header.id}
                  header={header}
                  className={cn(
                    header.id === "Time"
                      ? "w-12"
                      : header.id === "Type"
                        ? "w-24"
                        : header.id === "Token"
                          ? "flex-[2]"
                          : "flex-1",
                    {
                      ["justify-end"]:
                        header.id !== "Token" &&
                        header.id !== "Time" &&
                        header.id !== "Type" &&
                        header.id !== "Trader",
                    }
                  )}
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
                    className={cn(
                      cell.column.id === "Time"
                        ? "w-12"
                        : cell.column.id === "Type"
                          ? "w-24"
                          : cell.column.id === "Token"
                            ? "flex-[2]"
                            : "flex-1",
                      {
                        ["justify-end"]:
                          cell.column.id !== "Token" &&
                          cell.column.id !== "Time" &&
                          cell.column.id !== "Type" &&
                          cell.column.id !== "Trader",
                      }
                    )}
                  >
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </TableCell>
                ))}
              </TableRow>
            ))
          ) : (
            <TableFallback text="No Open Orders" colSpan={columns.length} />
          )}
        </TableBody>
      </Table>

      <TableFooter
        page={page}
        pageSize={pageSize}
        isLoading={false}
        total={data.length}
        hasData={Boolean(data)}
        setParams={setParams}
      />

      {selectedSpot && (
        <SpotTradeDetailsSheet
          key={selectedSpot.token.token_address}
          tokenAddress={selectedSpot.token.token_address}
          isOpen={isDialogOpen}
          onClose={handleDialogClose}
        />
      )}
    </TableWrapper>
  )
}

export default TraderActivityTable
