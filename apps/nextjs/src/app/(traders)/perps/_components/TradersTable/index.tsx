"use client"

import React, { useCallback, useEffect, useMemo } from "react"
import { useRouter } from "next/navigation"
import { flexRender, getCoreRowModel, useReactTable } from "@tanstack/react-table"
import { parseAsBoolean, parseAsInteger, parseAsStringLiteral, useQueryStates } from "nuqs"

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

import { SortDir, TraderStats } from "@shotgun/types"
import { cn } from "@shotgun/utils"
import { usePerpsStore } from "@shotgun/zustand"

import { env } from "~/env"
import { useAccountStore, useSettingsStore } from "~/stores"
import { columns } from "./columns"

export const sortByArray = ["roi", "pnl", "trade_count", "win_rate"] as const

type SortType = (typeof sortByArray)[number]

type Props = {
  data?: { response: TraderStats[]; total: number }
  isLoading: boolean
}

const TradersTable = ({ data: tableData, isLoading }: Props) => {
  const router = useRouter()

  const initialVisibility = useSettingsStore((s) => s.globalColumnVisibility)

  const pagination = usePerpsStore((s) => s.pagination)
  const { resetPagination } = usePerpsStore((s) => s.actions)

  const wallet = useAccountStore((s) => s.wallet)
  const lastSeenTraders = useAccountStore((s) => s.lastSeenTraders)
  const { setLastSeenTraders } = useAccountStore((s) => s.actions)

  const [{ page, pageSize, sortBy, sortDir }, setParams] = useQueryStates({
    page: parseAsInteger.withDefault(0),
    pageSize: parseAsInteger.withDefault(20),
    favorites: parseAsBoolean,
    sortBy: parseAsStringLiteral(sortByArray).withDefault("pnl"),
    sortDir: parseAsStringLiteral(Object.values(SortDir)).withDefault(SortDir.DESC),
  })

  const { columnVisibility, setColumnVisibility } = useColumnVisibility(
    useCallback(
      () => ({
        ...initialVisibility,
        Copy: env.NEXT_PUBLIC_QA_TESTING === "true",
      }),
      [initialVisibility]
    )
  )

  const data = useMemo(() => {
    if (isLoading) {
      return Array(pageSize).fill({}) as TraderStats[]
    }

    return tableData?.response ?? []
  }, [isLoading, pageSize, tableData])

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

  // const tableContainerRef = useRef<HTMLDivElement>(undefined)

  const onHeaderClick = async (headerName: string) => {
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

    await setParams({
      page: 0,
      sortBy: headerName as SortType,
      sortDir: newSortDir,
    })
  }

  useEffect(() => {
    const updateParams = async () => {
      if (page > 0 && !pagination[page]) {
        await setParams({ page: 0 })
      }
    }

    updateParams().catch((error) => {
      console.error("Failed to update params:", error)
    })
  }, [page, pagination, setParams])

  const handleRowClick = (row: TraderStats, event: React.MouseEvent) => {
    if (isLoading) return

    const isCtrlClick = event.ctrlKey || event.metaKey

    const url = `/perps/${row.wallet_address}?protocol=${row.protocol}`

    if (isCtrlClick) {
      window.open(url, "_blank")
    } else {
      router.push(url)
    }

    setLastSeenTraders({ ...lastSeenTraders, [row.wallet_address]: Date.now() / 1000 })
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
                  sortBy={sortBy}
                  sortDir={sortDir}
                  onClick={() => onHeaderClick(header.id)}
                  className={cn({
                    "min-w-28 flex-1": header.id === "Copy",
                    "w-10 lg:w-12": header.id === "Favorites",
                    "w-full": header.id === "Trader Address",
                    "min-w-[120px] flex-1 justify-end":
                      header.id !== "Trader Address" &&
                      header.id !== "Copy" &&
                      header.id !== "Favorites",
                  })}
                />
              ))}
            </HeaderTableRow>
          ))}
        </TableHeader>
      </table>

      {/* <TableContainerProvider tableContainerRef={tableContainerRef}> */}
      <Table>
        <TableBody>
          {table.getRowModel().rows.length ? (
            table.getRowModel().rows.map((row) => (
              <TableRow
                key={row.id}
                onClick={(e) => handleRowClick(row.original, e)}
                className={cn("", {
                  "bg-gradient-to-r from-white/5 to-white/0":
                    row.original.wallet_address === wallet?.address,
                })}
              >
                {row.getVisibleCells().map((cell) => (
                  <TableCell
                    key={cell.id}
                    onClick={(e) => cell.column.id === "Copy" && e.stopPropagation()}
                    className={cn({
                      "w-10 lg:w-12": cell.column.id === "Favorites",
                      "min-w-28 flex-1": cell.column.id === "Copy",
                      "w-full": cell.column.id === "Trader Address",
                      "min-w-[120px] flex-1 justify-end":
                        cell.column.id !== "Trader Address" &&
                        cell.column.id !== "Favorites" &&
                        cell.column.id !== "Copy",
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
        {/* </TableContainerProvider> */}
      </Table>

      <TableFooter
        page={page}
        pageSize={pageSize}
        isLoading={isLoading}
        total={tableData?.total}
        hasData={Boolean(tableData)}
        setParams={setParams}
      />
    </TableWrapper>
  )
}

export default TradersTable
