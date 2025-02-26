"use client"

import React, { useCallback, useMemo, useState } from "react"
import { useParams } from "next/navigation"
import { flexRender, getCoreRowModel, useReactTable } from "@tanstack/react-table"
import { parseAsInteger, parseAsString, useQueryStates } from "nuqs"

import { useSpotTokenActionsQuery } from "@shotgun/hooks/spot"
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

import { TokenAction } from "@shotgun/types/spot"
import { cn } from "@shotgun/utils"

import { spotApiBaseUrl } from "~/constants"
import { env } from "~/env"
import { columns } from "./columns"
import mockdata from "./mockdata.json"
import SpotTradeDetailsSheet from "./SpotTradeDetailsSheet"

const TokenPerformanceTable = () => {
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [selectedSpot, setSelectedSpot] = useState<TokenAction | null>(null)

  const { address } = useParams<{ address: string }>()

  const [{ page, pageSize }, setParams] = useQueryStates({
    page: parseAsInteger.withDefault(0),
    pageSize: parseAsInteger.withDefault(5),
    spotAddress: parseAsString,
  })

  const { data: tableData, isLoading } = useSpotTokenActionsQuery(spotApiBaseUrl, {
    address,
    limit: pageSize,
    offset: page * pageSize,
  })

  const { columnVisibility, setColumnVisibility } = useColumnVisibility(
    useCallback(() => ({ Actions: env.NEXT_PUBLIC_QA_TESTING === "true" }), [])
  )

  const data = useMemo(() => {
    if (env.NEXT_PUBLIC_DEV_ENV !== "true") {
      return mockdata.response
    }

    if (isLoading) {
      return Array(pageSize).fill({}) as TokenAction[]
    }

    return tableData?.response ?? []
  }, [isLoading, pageSize, tableData])

  const columnsData = useMemo(
    () =>
      isLoading
        ? columns.map((col) => ({ ...col, cell: () => <Skeleton className="h-10 w-full" /> }))
        : columns,
    [isLoading]
  )

  const table = useReactTable<TokenAction>({
    data: data as TokenAction[],
    columns: columnsData,
    state: { columnVisibility },
    onColumnVisibilityChange: setColumnVisibility,
    getCoreRowModel: getCoreRowModel(),
    debugTable: true,
    manualPagination: true,
  })

  const handleRowClick = async (
    e: React.MouseEvent<HTMLTableRowElement, MouseEvent>,
    spot: TokenAction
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
                  className={cn(header.id === "Token" ? "flex-[2]" : "flex-1", {
                    ["justify-end"]: header.id !== "Token",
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
                    className={cn(cell.column.id === "Token" ? "flex-[2]" : "flex-1", {
                      ["justify-end"]: cell.column.id !== "Token",
                    })}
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
        total={tableData?.total}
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

export default TokenPerformanceTable
