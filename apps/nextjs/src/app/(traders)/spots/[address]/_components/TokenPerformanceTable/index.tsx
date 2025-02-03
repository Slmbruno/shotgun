"use client"

import React, { useCallback, useMemo, useState } from "react"
import { flexRender, getCoreRowModel, useReactTable } from "@tanstack/react-table"
import { parseAsInteger, parseAsString, useQueryStates } from "nuqs"

import { useSpotTokenActionsQuery } from "@shotgun/hooks/spots"
import { useColumnVisibility } from "~/hooks"

import { Skeleton } from "~/components/ui"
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

import { ChainKeys } from "@shotgun/constants/chains"
import { Token } from "@shotgun/types"
import { cn } from "@shotgun/utils"

import { env } from "~/env"
import { columns } from "./columns"
import mockdata from "./mockdata.json"
import SpotDetailsSheet from "./SpotDetailsSheet"

export type TempTokenAction = {
  name: string
  image: string
  address: string
  token: Token
  chain: ChainKeys
  realized_roi: number | null
  realized_pnl: number | null
  unrealized_roi: number | null
  unrealized_pnl: number | null
  holdings_usd: number
  holdings: number
  buy_avg: number
  avg_buy_price: number
  sell_avg: number
  avg_sell_price: number
  number_buys: number
  number_sells: number
}

type Props = {
  address: string
}

const TokenPerformanceTable = ({ address }: Props) => {
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [selectedSpot, setSelectedSpot] = useState<TempTokenAction | null>(null)

  const [{ page, pageSize }, setParams] = useQueryStates({
    page: parseAsInteger.withDefault(0),
    pageSize: parseAsInteger.withDefault(20),
    spotAddress: parseAsString,
  })

  const { data: tableData, isLoading } = useSpotTokenActionsQuery({
    address,
    limit: pageSize,
    offset: page * pageSize,
  })

  const { columnVisibility, setColumnVisibility } = useColumnVisibility(
    useCallback(() => ({ Actions: env.NEXT_PUBLIC_QA_TESTING === "true" }), [])
  )

  const data = useMemo(() => {
    if (env.NEXT_PUBLIC_DEV_ENV !== "true") {
      return mockdata
    }

    if (isLoading) {
      return Array(pageSize).fill({}) as TempTokenAction[]
    }

    return tableData ?? []
  }, [isLoading, pageSize, tableData])

  const columnsData = useMemo(
    () => (isLoading ? columns.map((col) => ({ ...col, cell: () => <Skeleton /> })) : columns),
    [isLoading]
  )
  const table = useReactTable<TempTokenAction>({
    data: data as TempTokenAction[],
    columns: columnsData,
    state: { columnVisibility },
    onColumnVisibilityChange: setColumnVisibility,
    getCoreRowModel: getCoreRowModel(),
    debugTable: true,
    manualPagination: true,
  })

  const handleRowClick = async (
    e: React.MouseEvent<HTMLTableRowElement, MouseEvent>,
    spot: TempTokenAction
  ) => {
    e.stopPropagation()

    // if (isLoading) return

    setSelectedSpot(spot)
    setIsDialogOpen(true)
    await setParams({ spotAddress: spot.address })
  }

  const handleDialogClose = async () => {
    setIsDialogOpen(false)
    await setParams({ spotAddress: null })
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
          {table.getRowModel().rows.length ? (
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
        total={data.length}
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
