"use client"

import React, { useState } from "react"
import { flexRender, getCoreRowModel, useReactTable } from "@tanstack/react-table"
import { parseAsInteger, parseAsString, useQueryStates } from "nuqs"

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

import { ChainKeys } from "~/app/traders/[traderAddress]/constants"
import { ProtocolKeys } from "~/constants/protocols"
import { cn } from "~/utils"
import { columns } from "./columns"
import data from "./mockdata.json"
import SpotDetailsSheet from "./SpotDetailsSheet"

interface Props {
  spotAddress: string
  protocol: ProtocolKeys | null
}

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
const TokenPerformanceTable = ({}: Props) => {
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [selectedSpot, setSelectedSpot] = useState<TempTokenAction | null>(null)

  const [{ page, pageSize }, setParams] = useQueryStates({
    page: parseAsInteger.withDefault(0),
    pageSize: parseAsInteger.withDefault(20),
    spotAddress: parseAsString,
  })

  // const { data: tableData, isLoading } = useSpotTokenActions(address)

  // const data = useMemo<TokenAction[]>(
  //   () => (isLoading ? Array(10).fill({}) : tableData || []),
  //   [isLoading, tableData]
  // )

  // const columnsData = useMemo(
  //   () =>
  //     isLoading
  //       ? columns.map((col) => ({ ...col, cell: () => <Skeleton className="h-5 w-full" /> }))
  //       : columns,
  //   [isLoading]
  // )

  const table = useReactTable<TempTokenAction>({
    data: data as any,
    columns,
    getCoreRowModel: getCoreRowModel(),
    debugTable: true,
    manualPagination: true,
  })

  const handleRowClick = (
    e: React.MouseEvent<HTMLTableRowElement, MouseEvent>,
    spot: TempTokenAction
  ) => {
    e.stopPropagation()

    // if (isLoading) return

    setSelectedSpot(spot)
    setIsDialogOpen(true)
    setParams({ spotAddress: spot.name })
  }

  const handleDialogClose = () => {
    setIsDialogOpen(false)
    setParams({ spotAddress: null })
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
                  className={cn(header.id === "Token" ? "flex-[2]" : "flex-1", {
                    ["justify-end"]: header.id !== "Token",
                  })}
                />
              ))}
            </HeaderTableRow>
          ))}
        </TableHeader>
      </table>

      <Table>
        <TableBody>
          {table.getRowModel().rows?.length ? (
            table.getRowModel().rows.map((row) => (
              <TableRow key={row.id} onClick={(e) => handleRowClick(e, row.original)}>
                {row.getVisibleCells().map((cell) => (
                  <TableCell
                    key={cell.id}
                    className={cn(cell.column.id === "Token" ? "flex-[2]" : "flex-1", {
                      ["justify-end"]: cell.column.id !== "Token",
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
        total={data?.length}
        hasData={Boolean(data)}
        setParams={setParams}
      />

      {selectedSpot && (
        <SpotDetailsSheet spot={selectedSpot} isOpen={isDialogOpen} onClose={handleDialogClose} />
      )}
    </TableWrapper>
  )
}

export default TokenPerformanceTable
