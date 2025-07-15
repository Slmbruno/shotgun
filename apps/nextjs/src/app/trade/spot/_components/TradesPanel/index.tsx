"use client"

import React, { useCallback, useEffect, useMemo } from "react"
import { useRouter } from "next/navigation"
import { flexRender, getCoreRowModel, useReactTable } from "@tanstack/react-table"

import { useTokenTradesQuery } from "@shotgun/hooks/trade"
import { useColumnVisibility } from "~/hooks"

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

import { SpotTransaction } from "@shotgun/types/spot"
import { cn } from "@shotgun/utils"

import { solanaApiBaseUrl } from "~/constants"
import { useIsDesktop } from "~/context/ScreenWidthProvider"
import { env } from "~/env"
import useWebsocketClient from "../../WebsocketClient"
import WebsocketStatusButton from "../WebsocketStatusButton"
import { columns } from "./columns"

export type SpotTradingTradeWithMaxValue = SpotTransaction & {
  maxValue: number
}

interface Props {
  tokenAddress?: string
  poolAddress?: string
}

const TradesPanel = ({ tokenAddress, poolAddress }: Props) => {
  const router = useRouter()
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

  const onMouseUp = (event: React.MouseEvent, wallet: string) => {
    if (event.button === 1) {
      window.open(`/traders/spot/${wallet}`, "_blank")
    }
  }

  const handleClick = (event: React.MouseEvent, wallet: string) => {
    if (event.ctrlKey || event.metaKey) {
      window.open(`/traders/spot/${wallet}`, "_blank")
    } else {
      router.push(`/traders/spot/${wallet}`)
    }
  }

  return (
    <div className="flex h-full w-[310px] flex-col border-l">
      <div className="flex items-center gap-2 border-b px-3 py-2.5">
        <p>Trades</p>

        <WebsocketStatusButton isPaused={isPaused} />
      </div>

      <table>
        <TableHeader>
          {table.getHeaderGroups().map((headerGroup) => (
            <HeaderTableRow key={headerGroup.id}>
              {headerGroup.headers.map((header) => (
                <TableHead
                  key={header.id}
                  sortBy={"time"}
                  header={header}
                  className={cn(
                    "px-2! py-1!",
                    header.id === "time" || header.id === "Type" ? "w-16" : "flex-1",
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
              <TableRow
                key={row.id}
                className="relative"
                onClick={(e) => {
                  e.stopPropagation()
                  handleClick(e, row.original.wallet)
                }}
                onMouseUp={(e) => {
                  e.stopPropagation()
                  onMouseUp(e, row.original.wallet)
                }}
              >
                {row.getVisibleCells().map((cell, index) => (
                  <TableCell
                    key={cell.id}
                    className={cn(
                      "px-2! py-1!",
                      cell.column.id === "time" || cell.column.id === "Type" ? "w-16" : "flex-1",
                      {
                        "justify-end": cell.column.id !== "Amount",
                      }
                    )}
                  >
                    {index === 0 && (
                      <span
                        style={{
                          width: `${(row.original.volume_usd / row.original.maxValue) * 100}%`,
                        }}
                        className={cn(
                          "absolute top-0 left-0 h-full bg-gradient-to-r",
                          row.original.kind === "buy"
                            ? "from-positive/[0.01] to-positive/10"
                            : "from-destructive/[0.01] to-destructive/10"
                        )}
                      />
                    )}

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
