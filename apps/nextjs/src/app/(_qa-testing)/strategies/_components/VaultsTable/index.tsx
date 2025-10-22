"use client"

import React, { useCallback } from "react"
import { useRouter } from "next/navigation"
import { flexRender, getCoreRowModel, useReactTable } from "@tanstack/react-table"
import { parseAsInteger, useQueryStates } from "nuqs"

import { useColumnVisibility } from "~/hooks"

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

import { env } from "~/env"
import data from "../../mockdata.json"
import { Vault } from "../../types"
import { columns } from "./columns"

const getClassname = (id: string) =>
  cn(id === "Vault Name" ? "w-full" : "min-w-36 flex-1", {
    "justify-end": id !== "Vault Name",
  })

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
                  <TableBodyRow
                    key={row.id}
                    onClick={() => router.push(`/strategies/${row.original.address}`)}
                  >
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

export default VaultsTable
