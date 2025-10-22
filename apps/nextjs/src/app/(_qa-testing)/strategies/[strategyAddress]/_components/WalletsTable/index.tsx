"use client"

import React from "react"
import { flexRender, getCoreRowModel, useReactTable } from "@tanstack/react-table"
import { parseAsInteger, useQueryStates } from "nuqs"

import {
  Table,
  TableBody,
  TableBodyContent,
  TableBodyRow,
  TableBodyWrapper,
  TableCell,
  TableFallback,
  TableFooter,
  TableHead,
  TableHeader,
  TableHeaderRow,
  TableWrapper,
} from "~/components/ui/Table"

import { cn } from "@shotgun/utils"

import { StrategyWallet } from "../../../types"
import { columns } from "./columns"
import data from "./mockdata.json"

const getClassname = (id: string) =>
  cn(id === "Wallet" ? "w-full" : "min-w-36 flex-1", {
    "justify-end": id !== "Wallet",
  })

const WalletsTable = () => {
  const [{ page }, setParams] = useQueryStates({
    page: parseAsInteger.withDefault(0),
  })

  const table = useReactTable<StrategyWallet>({
    data,
    columns,
    getCoreRowModel: getCoreRowModel(),
    manualPagination: true,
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
                <TableFallback />
              )}
            </TableBodyContent>
          </TableBody>
        </TableBodyWrapper>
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
