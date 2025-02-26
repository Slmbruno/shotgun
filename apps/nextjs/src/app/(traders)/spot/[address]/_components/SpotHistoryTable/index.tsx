"use client"

import { useCallback, useMemo } from "react"
import { flexRender, getCoreRowModel, useReactTable } from "@tanstack/react-table"

import { useTradeActivityQuery } from "@shotgun/hooks/spot"
import { useColumnVisibility, useIsDesktop } from "~/hooks"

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

import { SortDir } from "@shotgun/types"
import { ChainKeys } from "@shotgun/types/chains"
import { TradeActivity } from "@shotgun/types/spot"
import { cn } from "@shotgun/utils"

import { spotApiBaseUrl } from "~/constants"
import { env } from "~/env"
import { columns } from "./columns"

type Props = {
  walletAddress: string
  tokenAddress: string
}
const SpotHistoryTable = ({ walletAddress, tokenAddress }: Props) => {
  const isDesktop = useIsDesktop()

  const { data: tableData, isLoading } = useTradeActivityQuery(spotApiBaseUrl, {
    walletAddress,
    tokenAddress,
    chain: ChainKeys.SOLANA,
    offset: 0,
    limit: 20,
  })

  const { columnVisibility, setColumnVisibility } = useColumnVisibility(
    useCallback(() => ({ "Size Delta": isDesktop, "Market Price": isDesktop }), [isDesktop])
  )

  const columnsData = useMemo(
    () =>
      isLoading
        ? columns.map((col) => ({ ...col, cell: () => <Skeleton className="h-10 w-full" /> }))
        : columns,
    [isLoading]
  )
  const data = useMemo(() => {
    if (env.NEXT_PUBLIC_DEV_ENV !== "true" || isLoading) {
      return Array(5).fill({}) as TradeActivity[]
    }

    return tableData ?? []
  }, [isLoading, tableData])

  const table = useReactTable<TradeActivity>({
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
                  sortDir={SortDir.DESC}
                  sortBy="Time"
                  className={cn(
                    header.id === "time" ? "w-12" : header.id === "Action" ? "w-20" : "flex-1",
                    {
                      ["justify-end"]: header.id !== "time" && header.id !== "Action",
                    }
                  )}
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
                      cell.column.id === "time"
                        ? "w-12"
                        : cell.column.id === "Action"
                          ? "w-24"
                          : "flex-1",
                      {
                        ["justify-end"]: cell.column.id !== "time" && cell.column.id !== "Action",
                      }
                    )}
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
    </>
  )
}

export default SpotHistoryTable
