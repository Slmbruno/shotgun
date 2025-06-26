"use client"

import React, { useCallback, useEffect, useMemo } from "react"
import { flexRender, getCoreRowModel, useReactTable } from "@tanstack/react-table"

import { useTokenTradesQuery } from "@shotgun/hooks/trade"
import { useColumnVisibility } from "~/hooks"
import { SpotTransaction } from "node_modules/@shotgun/hooks/src/trade/useTokenTradesQuery"

import { Skeleton } from "~/components/ui"
import {
  HeaderTableRow,
  Table,
  TableBody,
  TableCell,
  TableFallback,
  TableHead,
  TableHeader,
  TableRow,
} from "~/components/ui/Table"

import { cn } from "@shotgun/utils"

import { solanaApiBaseUrl } from "~/constants"
import { useIsDesktop } from "~/context/ScreenWidthProvider"
import { env } from "~/env"
import useWebsocketClient from "../../WebsocketClient"
import { columns } from "./columns"

export type SpotTradingTradeWithMaxValue = SpotTransaction & {
  maxValue: number
}

interface Props {
  tokenAddress?: string
  poolAddress?: string
}

const AllTradesTable = ({ tokenAddress, poolAddress }: Props) => {
  const isDesktop = useIsDesktop()

  const { subscribe } = useWebsocketClient()

  useEffect(() => {
    if (tokenAddress && poolAddress) {
      subscribe(`token:${tokenAddress}:${poolAddress}`)
    }
  }, [tokenAddress, poolAddress, subscribe])

  const { columnVisibility, setColumnVisibility } = useColumnVisibility(
    useCallback(
      () => ({
        Protocols: env.NEXT_PUBLIC_DEV_ENV === "true",
        Size: isDesktop,
        Leverage: isDesktop,
        Health: isDesktop,
        Protocol: isDesktop,
      }),
      [isDesktop]
    )
  )

  const { data: tableData, isLoading } = useTokenTradesQuery(solanaApiBaseUrl, {
    tokenAddress,
    poolAddress,
    nextCursor: "",
  })

  const maxUSDValue = useMemo(() => {
    return Math.max(...(tableData?.map((trade) => trade.volume_usd) ?? []))
  }, [tableData])

  const data = useMemo(() => {
    if (isLoading) {
      return Array(10).fill({}) as SpotTradingTradeWithMaxValue[]
    }

    return tableData?.map((trade) => ({ ...trade, maxValue: maxUSDValue })) ?? []
  }, [isLoading, maxUSDValue, tableData])

  const columnsData = useMemo(
    () =>
      isLoading
        ? columns.map((col) => ({ ...col, cell: () => <Skeleton className="h-5 w-full" /> }))
        : columns,
    [isLoading]
  )

  const table = useReactTable<SpotTradingTradeWithMaxValue>({
    data,
    columns: columnsData,
    state: { columnVisibility },
    onColumnVisibilityChange: setColumnVisibility,
    getCoreRowModel: getCoreRowModel(),
    debugTable: true,
    manualPagination: true,
  })

  return (
    <>
      <table>
        <TableHeader>
          {table.getHeaderGroups().map((headerGroup) => (
            <HeaderTableRow key={headerGroup.id}>
              {headerGroup.headers.map((header) => (
                <TableHead
                  key={header.id}
                  header={header}
                  sortBy="time"
                  className={cn(header.id === "time" || header.id === "Type" ? "w-16" : "flex-1", {
                    "justify-end": header.id === "Trader",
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
              <TableRow key={row.id}>
                {row.getVisibleCells().map((cell) => (
                  <TableCell
                    key={cell.id}
                    className={cn(
                      "relative",
                      cell.column.id === "time" || cell.column.id === "Type" ? "w-16" : "flex-1",
                      {
                        "justify-end": cell.column.id === "Trader",
                      }
                    )}
                  >
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </TableCell>
                ))}
              </TableRow>
            ))
          ) : (
            <TableFallback text="No Trades Found" colSpan={columnsData.length} />
          )}
        </TableBody>
      </Table>
    </>
  )
}

export default AllTradesTable
