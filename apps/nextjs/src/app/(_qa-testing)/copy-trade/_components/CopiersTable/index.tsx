"use client"

import React, { useCallback, useState } from "react"
import { usePathname } from "next/navigation"
import { flexRender, getCoreRowModel, useReactTable } from "@tanstack/react-table"
import { parseAsInteger, useQueryStates } from "nuqs"

import { useColumnVisibility } from "~/hooks"

import CopierSheet from "~/app/(traders)/_components/CopierSheet"
import { getTradeType } from "~/components/tableCells/CopyTradeCell"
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

import { TraderType } from "@shotgun/types"
import { cn } from "@shotgun/utils"

import { env } from "~/env"
import { columns } from "./columns"
import mockdata from "./mockdata.json"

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
  type: TraderType
  open_pos?: number // TODO : remove
}

const CopiersTable = () => {
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [selectedTrade, setSelectedTrade] = useState<Copier | null>(null)

  const [{ page }, setParams] = useQueryStates({
    page: parseAsInteger.withDefault(0),
  })
  const pathname = usePathname()

  const { columnVisibility, setColumnVisibility } = useColumnVisibility(
    useCallback(
      () => ({
        "Copied By": pathname.includes("copy-trade"),
        Actions: env.NEXT_PUBLIC_QA_TESTING === "true",
      }),
      [pathname]
    )
  )

  const table = useReactTable<Copier>({
    // eslint-disable-next-line @typescript-eslint/ban-ts-comment
    //@ts-expect-error
    data: mockdata,
    columns,
    state: { columnVisibility },
    onColumnVisibilityChange: setColumnVisibility,
    getCoreRowModel: getCoreRowModel(),
    debugTable: true,
    manualPagination: true,
  })

  const handleRowClick = (e: React.MouseEvent<HTMLTableRowElement, MouseEvent>, copier: Copier) => {
    e.stopPropagation()

    // if (isLoading) return

    setSelectedTrade(copier)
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
                    "w-full": header.id === "CopyTrading Wallets",
                    "min-w-48 flex-1": header.id === "Actions",
                    "min-w-36 flex-1 justify-end":
                      header.id !== "CopyTrading Wallets" && header.id !== "Actions",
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
                    onClick={(e) => cell.column.id === "Actions" && e.stopPropagation()}
                    className={cn({
                      "w-full": cell.column.id === "CopyTrading Wallets",
                      "min-w-48 flex-1": cell.column.id === "Actions",
                      "min-w-36 flex-1 justify-end":
                        cell.column.id !== "CopyTrading Wallets" && cell.column.id !== "Actions",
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
        total={mockdata.length}
        hasData={true}
        setParams={setParams}
      />

      {selectedTrade && (
        <CopierSheet
          key={selectedTrade.address}
          address={selectedTrade.address}
          type={getTradeType(selectedTrade)}
          isOpen={isDialogOpen}
          onClose={() => setIsDialogOpen(false)}
        />
      )}
    </TableWrapper>
  )
}

export default CopiersTable
