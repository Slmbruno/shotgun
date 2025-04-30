"use client"

import React, { useCallback, useMemo, useState } from "react"
import { useParams } from "next/navigation"
import { flexRender, getCoreRowModel, useReactTable } from "@tanstack/react-table"
import { parseAsInteger, parseAsString, parseAsStringLiteral, useQueryStates } from "nuqs"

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
} from "~/components/ui/Table"

import { SortDir } from "@shotgun/types"
import { TokenAction } from "@shotgun/types/spot"
import { cn } from "@shotgun/utils"

import { spotApiBaseUrl } from "~/constants"
import { useIsDesktop } from "~/context/ScreenWidthProvider"
import { env } from "~/env"
import { columns } from "./columns"
import SpotTradeDetailsSheet from "./SpotTradeDetailsSheet"

const getClassName = (id: string) =>
  cn("min-w-36 flex-1", {
    "sticky left-0 z-20": id === "Token",
    "justify-end": id !== "Token",
  })

const TokenPerformanceTable = () => {
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [selectedSpot, setSelectedSpot] = useState<TokenAction | null>(null)

  const isDesktop = useIsDesktop()

  const { address } = useParams<{ address: string }>()

  const [{ page, pageSize, sortBy, sortDir }, setParams] = useQueryStates({
    page: parseAsInteger.withDefault(0),
    pageSize: parseAsInteger.withDefault(20),
    spotAddress: parseAsString,
    sortBy: parseAsString.withDefault("realized_pnl"),
    sortDir: parseAsStringLiteral(Object.values(SortDir)).withDefault(SortDir.DESC),
  })

  const { data: tableData, isLoading } = useSpotTokenActionsQuery(spotApiBaseUrl, {
    address,
    limit: pageSize,
    offset: page * pageSize,
    sortBy,
    sortDir,
  })

  const { columnVisibility, setColumnVisibility } = useColumnVisibility(
    useCallback(() => ({ Actions: env.NEXT_PUBLIC_QA_TESTING === "true" }), [])
  )

  const data = useMemo(() => {
    if (isLoading) return Array(pageSize).fill({}) as TokenAction[]

    if (!tableData) return []

    return tableData.response
  }, [isLoading, pageSize, tableData])

  const columnsData = useMemo(() => {
    if (!isLoading) return columns

    return columns.map((col) => ({ ...col, cell: () => <Skeleton className="h-10 w-full" /> }))
  }, [isLoading])

  const table = useReactTable<TokenAction>({
    data,
    columns: columnsData,
    state: { columnVisibility },
    onColumnVisibilityChange: setColumnVisibility,
    getCoreRowModel: getCoreRowModel(),
    debugTable: true,
    manualPagination: true,
  })

  const rows = table.getRowModel().rows

  const handleRowClick = async (
    e: React.MouseEvent<HTMLTableRowElement, MouseEvent>,
    spot: TokenAction
  ) => {
    e.stopPropagation()
    if (isLoading) return

    setSelectedSpot(spot)
    setIsDialogOpen(true)

    if (spot.token.token_address !== address) {
      await setParams({ spotAddress: spot.token.token_address })
    }
  }

  const handleDialogClose = async () => {
    setIsDialogOpen(false)
    await setParams({ spotAddress: null })
  }

  const onHeaderClick = async (headerName: string) => {
    let newSortDir = SortDir.DESC

    if (sortBy === headerName) {
      if (sortDir === SortDir.ASC) {
        newSortDir = SortDir.DESC
      }

      if (sortDir === SortDir.DESC) {
        newSortDir = SortDir.ASC
      }
    }

    await setParams({ page: 0, sortBy: headerName, sortDir: newSortDir })
  }

  const renderTableHeader = () => (
    <TableHeader>
      {table.getHeaderGroups().map((headerGroup) => (
        <HeaderTableRow key={headerGroup.id}>
          {headerGroup.headers.map((header) => (
            <TableHead
              key={header.id}
              header={header}
              sortBy={sortBy}
              onSortClick={() => onHeaderClick(header.id)}
              sortDir={sortDir}
              className={getClassName(header.id)}
            />
          ))}
        </HeaderTableRow>
      ))}
    </TableHeader>
  )

  const renderTableBody = () => (
    <TableBody>
      {rows.length > 0 ? (
        rows.map((row) => (
          <TableRow key={row.id} onClick={(e) => handleRowClick(e, row.original)}>
            {row.getVisibleCells().map((cell) => (
              <TableCell key={cell.id} className={getClassName(cell.column.id)}>
                {flexRender(cell.column.columnDef.cell, cell.getContext())}
              </TableCell>
            ))}
          </TableRow>
        ))
      ) : (
        <TableFallback text="No Open Orders" colSpan={columns.length} />
      )}
    </TableBody>
  )

  const renderTableFooter = () => (
    <>
      <TableFooter
        page={page}
        pageSize={pageSize}
        label="Tokens found"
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
    </>
  )

  if (isDesktop)
    return (
      <>
        <table>{renderTableHeader()}</table>
        <Table>{renderTableBody()}</Table>

        {renderTableFooter()}
      </>
    )

  return (
    <>
      <Table>
        {renderTableHeader()}
        {renderTableBody()}
      </Table>
      {renderTableFooter()}
    </>
  )
}

export default TokenPerformanceTable
