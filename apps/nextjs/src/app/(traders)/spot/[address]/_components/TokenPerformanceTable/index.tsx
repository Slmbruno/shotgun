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
import { useIsDesktop } from "~/context/ScreenWidthProvider"
import { env } from "~/env"
import { columns } from "./columns"
import SpotTradeDetailsSheet from "./SpotTradeDetailsSheet"

const generateClassName = (id: string) =>
  cn(id === "Token" ? "sticky left-0 flex-[2] shrink-0 bg-background lg:bg-inherit" : "flex-1", {
    "justify-end": id !== "Token",
  })

const TokenPerformanceTable = () => {
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [selectedSpot, setSelectedSpot] = useState<TokenAction | null>(null)

  const isDesktop = useIsDesktop()

  const { address } = useParams<{ address: string }>()

  const [{ page, pageSize }, setParams] = useQueryStates({
    page: parseAsInteger.withDefault(0),
    pageSize: parseAsInteger.withDefault(20),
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

  const renderTableHeader = () => (
    <TableHeader>
      {table.getHeaderGroups().map((headerGroup) => (
        <HeaderTableRow key={headerGroup.id}>
          {headerGroup.headers.map((header) => (
            <TableHead key={header.id} header={header} className={generateClassName(header.id)} />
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
              <TableCell key={cell.id} className={generateClassName(cell.column.id)}>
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
      <TableWrapper>
        <table>{renderTableHeader()}</table>
        <Table>{renderTableBody()}</Table>

        {renderTableFooter()}
      </TableWrapper>
    )

  return (
    <TableWrapper>
      <Table>
        {renderTableHeader()}
        {renderTableBody()}
      </Table>
      {renderTableFooter()}
    </TableWrapper>
  )
}

export default TokenPerformanceTable
