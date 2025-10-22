"use client"

import React, { useCallback, useState } from "react"
import { usePathname } from "next/navigation"
import { flexRender, getCoreRowModel, useReactTable } from "@tanstack/react-table"
import { parseAsInteger, useQueryStates } from "nuqs"

import { useColumnVisibility } from "~/hooks"

import CopierSheet from "~/app/traders/_components/CopierSheet"
import { getTradeType } from "~/components/tableCells/CopyTradeCell"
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
    manualPagination: true,
  })

  const handleRowClick = (e: React.MouseEvent, copier: Copier) => {
    e.stopPropagation()

    // if (isLoading) return

    setSelectedTrade(copier)
    setIsDialogOpen(true)
  }

  const getClassname = (id: string) =>
    cn({
      "w-full": id === "CopyTrading Wallets",
      "min-w-48 flex-1": id === "Actions",
      "min-w-36 flex-1 justify-end": id !== "CopyTrading Wallets" && id !== "Actions",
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
                  <TableBodyRow key={row.id} onClick={(e) => handleRowClick(e, row.original)}>
                    {row.getVisibleCells().map((cell) => (
                      <TableCell
                        key={cell.id}
                        className={getClassname(cell.column.id)}
                        onClick={(e) => cell.column.id === "Actions" && e.stopPropagation()}
                      >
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
