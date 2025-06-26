"use client"

import React, { useCallback, useEffect, useMemo } from "react"
import { flexRender, getCoreRowModel, useReactTable } from "@tanstack/react-table"
import { Pause } from "lucide-react"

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

const TradesPanel = ({ tokenAddress, poolAddress }: Props) => {
  const isDesktop = useIsDesktop()

  const { subscribe, pause, resume } = useWebsocketClient()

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
  const { isPaused } = useWebsocketClient()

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
    <div className="border-border flex w-[400px] flex-col border-l">
      <div className="border-border flex items-center gap-2 border-b px-3 py-2">
        <p>Trades</p>

        <div className="flex items-center gap-2 pr-4">
          {isPaused ? (
            <Pause className="text-primary size-4" />
          ) : (
            <div className="bg-primary/40 animate- relative flex size-3 items-center gap-1 rounded-full">
              <div className="text-primary bg-primary absolute-center size-2 animate-ping rounded-full" />
            </div>
          )}
        </div>
      </div>

      <table>
        <TableHeader>
          {table.getHeaderGroups().map((headerGroup) => (
            <HeaderTableRow key={headerGroup.id}>
              {headerGroup.headers.map((header) => (
                <TableHead
                  key={header.id}
                  header={header}
                  className={cn(
                    "px-2! py-1!",
                    header.id === "Age" || header.id === "Type" ? "w-16" : "flex-1",
                    {
                      "justify-end": header.id !== "Amount",
                    }
                  )}
                />
              ))}
            </HeaderTableRow>
          ))}
        </TableHeader>
      </table>

      <Table onMouseEnter={pause} onMouseLeave={resume}>
        <TableBody>
          {table.getRowModel().rows.length ? (
            table.getRowModel().rows.map((row) => (
              <TableRow key={row.id}>
                {row.getVisibleCells().map((cell) => (
                  <TableCell
                    key={cell.id}
                    className={cn(
                      "relative px-2! py-1!",
                      cell.column.id === "Age" || cell.column.id === "Type" ? "w-16" : "flex-1",
                      {
                        "justify-end": cell.column.id !== "Amount",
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
    </div>
  )
}

export default TradesPanel
