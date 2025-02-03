"use client"

import React, { useCallback, useState } from "react"
import { usePathname } from "next/navigation"
import { flexRender, getCoreRowModel, useReactTable } from "@tanstack/react-table"
import { parseAsInteger, parseAsStringLiteral, useQueryStates } from "nuqs"

import { useColumnVisibility } from "~/hooks"

import CopierSheet from "~/app/(traders)/_components/CopierSheet"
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
import { columns } from "./columns"
import spotData from "./mockdata.json"
import perpsData from "./mockdata2.json"

export type Copier = {
  bought: number
  sold: number
  address: string
  name?: string
  txs_sent: number
  roi: number
  pnl: number
  txs_received: number
  realized: number
  last_active: number
}
const tabs = ["perps", "spots"] as const //TODO duplicated

const CopiersTable = () => {
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [selectedTrade, setSelectedTrade] = useState<string | null>(null)

  const [{ page, activeTab }, setParams] = useQueryStates({
    page: parseAsInteger.withDefault(0),
    activeTab: parseAsStringLiteral(tabs).withDefault("perps"),
  })
  const pathname = usePathname()

  const isSpot = pathname.includes("spots") || activeTab === "spots"
  const { columnVisibility, setColumnVisibility } = useColumnVisibility(
    useCallback(
      () => ({
        "Open Positions": !isSpot,
        "Copied By": pathname.includes("copy-trading"),
        Actions: env.NEXT_PUBLIC_QA_TESTING === "true",
      }),
      [isSpot, pathname]
    )
  )

  const table = useReactTable<Copier>({
    data: isSpot ? spotData : perpsData,
    columns,
    state: { columnVisibility },
    onColumnVisibilityChange: setColumnVisibility,
    getCoreRowModel: getCoreRowModel(),
    debugTable: true,
    manualPagination: true,
  })

  const handleRowClick = (
    e: React.MouseEvent<HTMLTableRowElement, MouseEvent>,
    address: string
  ) => {
    e.stopPropagation()

    // if (isLoading) return

    setSelectedTrade(address)
    setIsDialogOpen(true)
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
                    "w-full": header.id === "Copy Trading Wallets",
                    "min-w-48 flex-1": header.id === "Actions",
                    "min-w-36 flex-1 justify-end":
                      header.id !== "Copy Trading Wallets" && header.id !== "Actions",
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
              <TableRow key={row.id} onClick={(e) => handleRowClick(e, row.original.address)}>
                {/* <TableRow key={row.id} onClick={() => router.push(`/copier/${row.original.address}`)}> */}
                {row.getVisibleCells().map((cell) => (
                  <TableCell
                    key={cell.id}
                    onClick={(e) => cell.column.id === "Actions" && e.stopPropagation()}
                    className={cn({
                      "w-full": cell.column.id === "Copy Trading Wallets",
                      "min-w-48 flex-1": cell.column.id === "Actions",
                      "min-w-36 flex-1 justify-end":
                        cell.column.id !== "Copy Trading Wallets" && cell.column.id !== "Actions",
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
        total={pathname.includes("spots") ? spotData.length : perpsData.length}
        hasData={true}
        setParams={setParams}
      />

      {selectedTrade && (
        <CopierSheet
          key={selectedTrade}
          copierAddress={selectedTrade}
          isOpen={isDialogOpen}
          onClose={() => setIsDialogOpen(false)}
        />
      )}
    </TableWrapper>
  )
}

export default CopiersTable
