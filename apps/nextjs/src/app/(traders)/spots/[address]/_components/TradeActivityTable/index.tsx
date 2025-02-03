"use client"

import React, { useCallback, useState } from "react"
import { flexRender, getCoreRowModel, useReactTable } from "@tanstack/react-table"
import { parseAsInteger, parseAsString, useQueryStates } from "nuqs"

import { useColumnVisibility } from "~/hooks"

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

import { ChainKeys } from "@shotgun/constants/chains"
import { cn } from "@shotgun/utils"

import { env } from "~/env"
import { TempTokenAction } from "../TokenPerformanceTable"
import SpotDetailsSheet from "../TokenPerformanceTable/SpotDetailsSheet"
import { columns } from "./columns"
import data from "./mockdata.json"

export type TempTokenActionA = {
  name: string
  chain: ChainKeys
  image: string
  unrealized_pnl: number | null
  realized_pnl: number | null
  holdings: number
  buy_amount: number
  avg_buy_price: number
  avg_sell_price: number
  sell_amount: number
  buy_orders: number
  sell_orders: number
}

const TradeActivityTable = () => {
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [selectedSpot, setSelectedSpot] = useState<TempTokenActionA | null>(null)

  const [{ page, pageSize }, setParams] = useQueryStates({
    page: parseAsInteger.withDefault(0),
    pageSize: parseAsInteger.withDefault(20),
    spotAddress: parseAsString,
  })
  const { columnVisibility, setColumnVisibility } = useColumnVisibility(
    useCallback(() => ({ Actions: env.NEXT_PUBLIC_QA_TESTING === "true" }), [])
  )

  const table = useReactTable<TempTokenActionA>({
    data: data as TempTokenActionA[],
    columns,
    state: { columnVisibility },
    onColumnVisibilityChange: setColumnVisibility,
    getCoreRowModel: getCoreRowModel(),
    debugTable: true,
    manualPagination: true,
  })

  const handleRowClick = async (
    e: React.MouseEvent<HTMLTableRowElement, MouseEvent>,
    spot: TempTokenActionA
  ) => {
    e.stopPropagation()

    // if (isLoading) return

    setSelectedSpot(spot)
    setIsDialogOpen(true)
    await setParams({ spotAddress: spot.name })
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
                  className={cn({
                    ["flex-[2]"]: header.id === "Token",
                    ["w-12"]: header.id === "timer",
                    ["w-24"]: header.id === "Type",
                    ["flex-1 justify-end"]:
                      header.id !== "Token" && header.id !== "timer" && header.id !== "Type",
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
                    className={cn({
                      ["flex-[2]"]: cell.column.id === "Token",
                      ["w-12"]: cell.column.id === "timer",
                      ["w-24"]: cell.column.id === "Type",
                      ["flex-1 justify-end"]:
                        cell.column.id !== "Token" &&
                        cell.column.id !== "timer" &&
                        cell.column.id !== "Type",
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
        <SpotDetailsSheet
          spot={selectedSpot as unknown as TempTokenAction} //TODO
          isOpen={isDialogOpen}
          onClose={handleDialogClose}
        />
      )}
    </TableWrapper>
  )
}

export default TradeActivityTable
