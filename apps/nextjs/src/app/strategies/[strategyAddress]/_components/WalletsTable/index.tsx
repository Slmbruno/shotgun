"use client"

import React from "react"
import { flexRender, getCoreRowModel, useReactTable } from "@tanstack/react-table"
import { parseAsInteger, useQueryStates } from "nuqs"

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

import { StrategyWallet } from "~/app/strategies/types"
import { columns } from "./columns"
import data from "./mockdata.json"

const WalletsTable = () => {
  const [{ page }, setParams] = useQueryStates({
    page: parseAsInteger.withDefault(0),
  })

  const table = useReactTable<StrategyWallet>({
    data,
    columns,
    getCoreRowModel: getCoreRowModel(),
    debugTable: true,
    manualPagination: true,
  })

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
                  className={cn(header.id === "Wallet" ? "w-full" : "min-w-36 flex-1", {
                    "justify-end": header.id !== "Wallet",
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
              <TableRow key={row.id}>
                {row.getVisibleCells().map((cell) => (
                  <TableCell
                    key={cell.id}
                    className={cn(cell.column.id === "Wallet" ? "w-full" : "min-w-36 flex-1", {
                      "justify-end": cell.column.id !== "Wallet",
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

      <TableFooter
        page={page}
        pageSize={20}
        isLoading={false}
        total={data.length}
        hasData={true}
        setParams={setParams}
      />
    </TableWrapper>
  )
}

export default WalletsTable
