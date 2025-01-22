"use client"

import React, { useMemo, useState } from "react"
import { flexRender, getCoreRowModel, useReactTable } from "@tanstack/react-table"
import { parseAsInteger, parseAsString, useQueryStates } from "nuqs"

import { useSpotTokenActionsQuery } from "../../../_hooks"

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

import { cn } from "@shotgun/utils"

import { TokenAction } from "../../../types"
import { columns } from "./columns"
import SpotDetailsSheet from "./SpotDetailsSheet"

type Props = {
  address: string
}

const TokenPerformanceTable = ({ address }: Props) => {
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [selectedSpot, setSelectedSpot] = useState<TokenAction | null>(null)

  const [{ page, pageSize }, setParams] = useQueryStates({
    page: parseAsInteger.withDefault(0),
    pageSize: parseAsInteger.withDefault(20),
    spotAddress: parseAsString,
  })

  const { data: tableData, isLoading } = useSpotTokenActionsQuery({
    address,
    limit: pageSize,
    offset: page * pageSize,
  })

  const data = useMemo(() => {
    if (isLoading) {
      return Array(pageSize).fill({}) as TokenAction[]
    }

    return tableData ?? []
  }, [isLoading, pageSize, tableData])

  const columnsData = useMemo(
    () =>
      isLoading
        ? columns.map((col) => ({ ...col, cell: () => <Skeleton className="h-9 w-full" /> }))
        : columns,
    [isLoading]
  )

  const table = useReactTable<TokenAction>({
    data,
    columns: columnsData,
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
    await setParams({ spotAddress: spot.wallet_address })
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
        total={data.length}
        hasData={Boolean(data)}
        setParams={setParams}
      />

      {selectedSpot && (
        <SpotDetailsSheet spot={selectedSpot} isOpen={isDialogOpen} onClose={handleDialogClose} />
      )}
    </TableWrapper>
  )
}

export default TokenPerformanceTable
