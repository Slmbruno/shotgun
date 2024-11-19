"use client"

import React, { useEffect, useMemo, useRef, useState } from "react"
import { useRouter } from "next/navigation"
import { flexRender, getCoreRowModel, useReactTable, VisibilityState } from "@tanstack/react-table"
import { ChevronDown, ChevronUp } from "lucide-react"
import { parseAsBoolean, parseAsInteger, parseAsStringLiteral, useQueryStates } from "nuqs"

import TableFallback from "~/components/TableFallback"
import TableFooter from "~/components/TableFooter"
import { Skeleton } from "~/components/ui"
import {
  HeaderTableRow,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "~/components/ui/Table"

import { useAccountStore, useSettingsStore } from "~/stores"
import { SortDir, TraderStats } from "~/types"
import { cn } from "~/utils"
import { columns } from "./columns"
import { TableContainerProvider } from "./context"

export const sortByArray = ["roi", "pnl", "trade_count", "win_rate"] as const

type SortType = (typeof sortByArray)[number]

type Props = {
  data?: { response: TraderStats[]; total: number }
  isLoading: boolean
}

const TradersTable = ({ data: tableData, isLoading }: Props) => {
  const router = useRouter()

  const wallet = useAccountStore((s) => s.wallet)
  const pagination = useSettingsStore((s) => s.pagination)
  const initialVisibility = useSettingsStore((s) => s.globalColumnVisibility)
  const { resetPagination } = useSettingsStore((s) => s.actions)

  const lastSeenTraders = useAccountStore((s) => s.lastSeenTraders)
  const { setLastSeenTraders } = useAccountStore((s) => s.actions)

  const [{ page, pageSize, sortBy, sortDir, favorites }, setParams] = useQueryStates({
    page: parseAsInteger.withDefault(0),
    pageSize: parseAsInteger.withDefault(100),
    favorites: parseAsBoolean,
    sortBy: parseAsStringLiteral(sortByArray).withDefault("pnl"),
    sortDir: parseAsStringLiteral(Object.values(SortDir)).withDefault(SortDir.DESC),
  })

  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>(initialVisibility)

  const data = useMemo(() => {
    return isLoading ? Array(pageSize).fill({}) : tableData?.response || []
  }, [isLoading, pageSize, tableData?.response])

  const columnsData = useMemo(
    () =>
      isLoading
        ? columns.map((col) => ({ ...col, cell: () => <Skeleton className="h-9 w-full" /> }))
        : columns,
    [isLoading]
  )

  const table = useReactTable<TraderStats>({
    data,
    columns: columnsData,
    state: { columnVisibility },
    getCoreRowModel: getCoreRowModel(),
    onColumnVisibilityChange: setColumnVisibility,
    debugTable: true,
  })

  //The virtualizer needs to know the scrollable container element
  const tableContainerRef = useRef<HTMLDivElement>(null)

  const onHeaderClick = (headerName: string) => {
    let newSortDir = SortDir.DESC

    if (sortBy === headerName) {
      if (sortDir === SortDir.ASC) {
        newSortDir = SortDir.DESC
      }

      if (sortDir === SortDir.DESC) {
        newSortDir = SortDir.ASC
      }
    }

    resetPagination()
    setParams({
      page: 0,
      sortBy: headerName as SortType,
      sortDir: newSortDir,
    })
  }

  useEffect(() => {
    if (page > 0 && !pagination[page]) {
      setParams({ page: 0 })
    }
  }, [page, pagination, setParams])

  const handleRowClick = (row: TraderStats, event: React.MouseEvent) => {
    if (isLoading) return

    const isCtrlClick = event.ctrlKey || event.metaKey

    const url = `/traders/${row.wallet_address}${row.protocol ? `?protocol=${row.protocol}` : ""}`

    if (isCtrlClick) {
      window.open(url, "_blank")
    } else {
      router.push(url)
    }

    setLastSeenTraders({ ...lastSeenTraders, [row.wallet_address]: Date.now() / 1000 })
  }

  return (
    <div className="flex size-full flex-col overflow-auto rounded-xl border border-border-secondary bg-white/[0.02]">
      <table>
        <TableHeader>
          {table.getHeaderGroups().map((headerGroup) => (
            <HeaderTableRow key={headerGroup.id}>
              {headerGroup.headers.map((header) => (
                <TableHead
                  key={header.id}
                  header={header}
                  sortBy={sortBy}
                  sortDir={sortDir}
                  onClick={() => onHeaderClick(header.id)}
                  className={cn(header.id === "Favorites" ? "w-10 lg:w-12" : "min-w-20", {
                    "flex-[2]": header.id === "Account",
                    "flex-1 justify-end": header.id !== "Account" && header.id !== "Favorites",
                  })}
                >
                  {!header.isPlaceholder && (
                    <div
                      className={cn(
                        "flex items-center gap-1 truncate",
                        header.column.getCanSort()
                          ? "cursor-pointer select-none hover:text-text"
                          : "pointer-events-none"
                      )}
                    >
                      {flexRender(header.column.columnDef.header, header.getContext())}

                      {header.column.getCanSort() && (
                        <>
                          {sortBy === header.id ? (
                            <>
                              {sortDir === "asc" ? (
                                <ChevronDown size={12} />
                              ) : sortDir === "desc" ? (
                                <ChevronUp size={12} />
                              ) : (
                                <></>
                              )}
                            </>
                          ) : (
                            <></>
                          )}
                        </>
                      )}
                    </div>
                  )}
                </TableHead>
              ))}
            </HeaderTableRow>
          ))}
        </TableHeader>
      </table>

      <TableContainerProvider tableContainerRef={tableContainerRef}>
        <TableBody>
          {table.getRowModel().rows?.length ? (
            table.getRowModel().rows.map((row) => (
              <TableRow
                key={row.id}
                onClick={(e) => handleRowClick(row.original, e)}
                className={cn("", {
                  "bg-gradient-to-r from-white/5 to-white/0":
                    row.original.wallet_address === wallet?.address,
                  "opacity-60":
                    lastSeenTraders[row.original.wallet_address] &&
                    !favorites &&
                    row.original.wallet_address !== wallet?.address,
                })}
              >
                {row.getVisibleCells().map((cell) => (
                  <TableCell
                    key={cell.id}
                    className={cn(cell.column.id === "Favorites" ? "w-10 lg:w-12" : "min-w-20", {
                      "flex-[2]": cell.column.id === "Account",
                      "flex-1 justify-end":
                        cell.column.id !== "Account" && cell.column.id !== "Favorites",
                    })}
                  >
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </TableCell>
                ))}
              </TableRow>
            ))
          ) : (
            <TableFallback colSpan={columnsData.length} />
          )}
        </TableBody>
      </TableContainerProvider>

      <TableFooter
        page={page}
        pageSize={pageSize}
        isLoading={isLoading}
        total={tableData?.total}
        hasData={Boolean(tableData)}
        setParams={setParams}
      />
    </div>
  )
}

export default TradersTable
