"use client"

import React from "react"
import { flexRender, getCoreRowModel, useReactTable } from "@tanstack/react-table"

import {
  HeaderTableRow,
  Table,
  TableBody,
  TableCell,
  TableFallback,
  TableHead,
  TableHeader,
  TableRow,
  TableWrapper,
} from "~/components/ui/Table"

import { cn } from "@shotgun/utils"

import { Gem } from "~/app/(_qa-testing)/hunt-gems/types"
import { columns } from "./columns"
import data from "./mockdata.json"

const TokensTable = () => {
  const table = useReactTable<Gem>({
    data: data.pools as Gem[],
    columns,
    getCoreRowModel: getCoreRowModel(),
    debugTable: true,
    manualPagination: true,
  })

  return (
    <TableWrapper>
      <Table>
        <TableHeader>
          {table.getHeaderGroups().map((headerGroup) => (
            <HeaderTableRow key={headerGroup.id}>
              {headerGroup.headers.map((header) => (
                <TableHead
                  key={header.id}
                  header={header}
                  className={cn(
                    header.id === "#"
                      ? "w-8"
                      : header.id === "Token" || header.id === "Degen Audit"
                        ? "flex-[4]"
                        : "flex-1",
                    {
                      "justify-end": header.id !== "Token" && header.id !== "Degen Audit",
                    }
                  )}
                />
              ))}
            </HeaderTableRow>
          ))}
        </TableHeader>

        <TableBody>
          {table.getRowModel().rows.length ? (
            table.getRowModel().rows.map((row) => (
              <TableRow key={row.id}>
                {row.getVisibleCells().map((cell) => (
                  <TableCell
                    key={cell.id}
                    className={cn(
                      cell.column.id === "#"
                        ? "w-8"
                        : cell.column.id === "Token" || cell.column.id === "Degen Audit"
                          ? "flex-[4]"
                          : "flex-1",
                      {
                        "justify-end":
                          cell.column.id !== "Token" && cell.column.id !== "Degen Audit",
                      }
                    )}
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
    </TableWrapper>
  )
}

export default TokensTable
