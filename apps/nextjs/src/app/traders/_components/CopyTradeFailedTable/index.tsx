"use client"

import React from "react"
import { flexRender, getCoreRowModel, useReactTable } from "@tanstack/react-table"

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

import { ChainKeys } from "@shotgun/types/chains"
import { cn } from "@shotgun/utils"

import { columns } from "./columns"
import data from "./mockdata.json"

export type TempTokenAction = {
  name: string
  chain: ChainKeys
  unrealized_pnl: number
  realized_pnl: number
  holdings: number
  buy_amount: number
  avg_buy_price: number
  avg_sell_price: number
  sell_amount: number
  buy_orders: number
  sell_orders: number
}

const CopyTradeFailedTable = () => {
  const table = useReactTable<TempTokenAction>({
    data: data as TempTokenAction[],
    columns,
    getCoreRowModel: getCoreRowModel(),
    manualPagination: true,
  })

  const getClassname = (id: string) =>
    cn({
      ["flex-2"]: id === "Token",
      ["w-12"]: id === "timer",
      ["w-24"]: id === "Type",
      ["flex-1 justify-end"]: id !== "Token" && id !== "timer" && id !== "Type",
    })

  return (
    <TableWrapper>
      <Table hasFooter>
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
                  <TableBodyRow key={row.id}>
                    {row.getVisibleCells().map((cell) => (
                      <TableCell key={cell.id} className={getClassname(cell.column.id)}>
                        {flexRender(cell.column.columnDef.cell, cell.getContext())}
                      </TableCell>
                    ))}
                  </TableBodyRow>
                ))
              ) : (
                <TableFallback text="No Open Orders" />
              )}
            </TableBodyContent>
          </TableBody>
        </TableBodyWrapper>
      </Table>
    </TableWrapper>
  )
}

export default CopyTradeFailedTable
