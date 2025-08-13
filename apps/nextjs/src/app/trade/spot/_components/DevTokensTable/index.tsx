"use client"

import React, { useCallback, useMemo } from "react"
import { useRouter } from "next/navigation"
import { flexRender, getCoreRowModel, useReactTable } from "@tanstack/react-table"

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

import { DevTokenInfo } from "@shotgun/types/trending"
import { cn } from "@shotgun/utils"

import { useIsDesktop } from "~/context/ScreenWidthProvider"
import { env } from "~/env"
import useSpotTradingStore from "../../useSpotTradingStore"
import { columns } from "./columns"

const DevTokensTable = () => {
  const isDesktop = useIsDesktop()
  const router = useRouter()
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

  const { devInfo: tableData, isDevInfoLoading: isLoading } = useSpotTradingStore()

  const data = useMemo(() => {
    if (isLoading) {
      return Array(10).fill({}) as DevTokenInfo[]
    }

    return tableData?.tokens ?? []
  }, [isLoading, tableData])

  const columnsData = useMemo(
    () =>
      isLoading
        ? columns.map((col) => ({ ...col, cell: () => <Skeleton className="h-5 w-full" /> }))
        : columns,
    [isLoading]
  )
  const table = useReactTable({
    data,
    columns: columnsData,
    state: { columnVisibility },
    onColumnVisibilityChange: setColumnVisibility,
    getCoreRowModel: getCoreRowModel(),
    manualPagination: true,
  })

  const onMouseUp = (event: React.MouseEvent, token: string) => {
    if (event.button === 1) {
      window.open(`/trade/spot?token=${token}`, "_blank")
    }
  }

  const handleClick = (event: React.MouseEvent, token: string) => {
    if (event.ctrlKey || event.metaKey) {
      window.open(`/trade/spot?token=${token}`, "_blank")
    } else {
      router.push(`/trade/spot?token=${token}`)
    }
  }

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
                  className={cn(header.id === "Pair Info" ? "min-w-46 flex-1" : "flex-[0.5]", {
                    "justify-end":
                      header.id === "Liquidity" ||
                      header.id === "MCap" ||
                      header.id === "Volume" ||
                      header.id === "Txns",
                    "justify-center": header.id === "Migrated",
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
              <TableRow
                key={row.id}
                className="group"
                onClick={(e) => handleClick(e, row.original.metadata.address)}
                onMouseUp={(e) => onMouseUp(e, row.original.metadata.address)}
              >
                {row.getVisibleCells().map((cell) => (
                  <TableCell
                    key={cell.id}
                    className={cn(
                      cell.column.id === "Pair Info" ? "min-w-46 flex-1" : "flex-[0.5]",
                      {
                        "justify-end":
                          cell.column.id === "Liquidity" ||
                          cell.column.id === "MCap" ||
                          cell.column.id === "Volume" ||
                          cell.column.id === "Txns",
                        "justify-center": cell.column.id === "Migrated",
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

export default DevTokensTable
