"use client"

import React, { useCallback, useMemo } from "react"
import { flexRender, getCoreRowModel, useReactTable } from "@tanstack/react-table"

import { useColumnVisibility } from "~/hooks"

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

import { cn } from "@shotgun/utils"

import { PortfolioTokenConverted } from "~/app/portfolio/spot/page"
import { useIsDesktop } from "~/context/ScreenWidthProvider"
import { env } from "~/env"
import { columns } from "./columns"

const getClassName = (id: string) =>
  cn("min-w-36 flex-1", {
    "": id === "Asset",
  })

const YourHoldingsTable = ({
  data,
  isLoading,
  holdings = true,
}: {
  data: PortfolioTokenConverted[]
  isLoading: boolean
  holdings?: boolean
}) => {
  const isDesktop = useIsDesktop()

  const { columnVisibility, setColumnVisibility } = useColumnVisibility(
    useCallback(
      () => ({ Actions: env.NEXT_PUBLIC_QA_TESTING === "true", Holdings: holdings }),
      [holdings]
    )
  )

  const columnsData = useMemo(() => {
    if (!isLoading) return columns

    return columns.map((col) => ({ ...col, cell: () => <Skeleton className="h-10 w-full" /> }))
  }, [isLoading])

  const table = useReactTable<PortfolioTokenConverted>({
    data,
    columns: columnsData,
    state: { columnVisibility },
    onColumnVisibilityChange: setColumnVisibility,
    getCoreRowModel: getCoreRowModel(),
    debugTable: true,
    manualPagination: true,
  })

  const rows = table.getRowModel().rows

  const renderTableHeader = () => (
    <TableHeader>
      {table.getHeaderGroups().map((headerGroup) => (
        <HeaderTableRow key={headerGroup.id}>
          {headerGroup.headers.map((header) => (
            <TableHead key={header.id} header={header} className={getClassName(header.id)} />
          ))}
        </HeaderTableRow>
      ))}
    </TableHeader>
  )

  const renderTableBody = () => (
    <TableBody>
      {rows.length > 0 ? (
        rows.map((row) => (
          <TableRow key={row.id}>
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

  if (isDesktop)
    return (
      <>
        <table>{renderTableHeader()}</table>
        <Table>{renderTableBody()}</Table>
      </>
    )

  return (
    <>
      <Table>
        {renderTableHeader()}
        {renderTableBody()}
      </Table>
    </>
  )
}

export default YourHoldingsTable
