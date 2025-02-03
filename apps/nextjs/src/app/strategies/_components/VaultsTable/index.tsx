"use client"

import React, { useCallback } from "react"
import { useRouter } from "next/navigation"
import { flexRender, getCoreRowModel, useReactTable } from "@tanstack/react-table"
import { parseAsInteger, useQueryStates } from "nuqs"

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

import { cn } from "@shotgun/utils"

import { env } from "~/env"
import data from "../../mockdata.json"
import { Vault } from "../../types"
import { columns } from "./columns"

const VaultsTable = () => {
  const [{ page }, setParams] = useQueryStates({
    page: parseAsInteger.withDefault(0),
  })

  const router = useRouter()

  const { columnVisibility, setColumnVisibility } = useColumnVisibility(
    useCallback(
      () => ({
        Copy: env.NEXT_PUBLIC_QA_TESTING === "true",
      }),
      []
    )
  )
  const table = useReactTable<Vault>({
    data,
    columns,
    state: { columnVisibility },
    onColumnVisibilityChange: setColumnVisibility,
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
                  className={cn(header.id === "Vault Name" ? "w-full" : "min-w-36 flex-1", {
                    "justify-end": header.id !== "Vault Name",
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
              <TableRow
                key={row.id}
                onClick={() => router.push(`/strategies/${row.original.address}`)}
              >
                {row.getVisibleCells().map((cell) => (
                  <TableCell
                    key={cell.id}
                    className={cn(cell.column.id === "Vault Name" ? "w-full" : "min-w-36 flex-1", {
                      "justify-end": cell.column.id !== "Vault Name",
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

export default VaultsTable
