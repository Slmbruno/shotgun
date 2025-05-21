"use client"

import React, { createContext, useCallback, useEffect, useMemo, useRef } from "react"
import { useRouter } from "next/navigation"
import { UseQueryResult } from "@tanstack/react-query"
import { flexRender, getCoreRowModel, useReactTable } from "@tanstack/react-table"

import usePerpsQueryState, { PerpsSortType } from "../../_hooks/usePerpsQueryState"
import { useSaveSeenWalletMutation } from "@shotgun/hooks/account"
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

import { Pagination, SortDir, TraderStats } from "@shotgun/types"
import { ProtocolKeys } from "@shotgun/types/protocols"
import { cn } from "@shotgun/utils"
import { useAccountStore, usePerpsStore } from "@shotgun/zustand"

import { apiBaseUrl } from "~/constants"
import { env } from "~/env"
import { columns } from "./columns"

type Props = {
  query: UseQueryResult<
    { response: TraderStats[]; total: number; pagination: Pagination; has_next: boolean },
    Error
  >
  isEmpty?: boolean
}

export const PerpsTableScrollRefContext =
  createContext<React.RefObject<HTMLDivElement | null> | null>(null)

const PerpsTable = ({ query, isEmpty = false }: Props) => {
  const [{ protocols, page, pageSize, sortBy, sortDir }, setParams] = usePerpsQueryState()

  const scrollRef = useRef<HTMLDivElement>(null)

  const router = useRouter()
  const authToken = useAccountStore((s) => s.authToken)
  const pagination = usePerpsStore((s) => s.pagination)
  const { resetPagination } = usePerpsStore((s) => s.actions)

  const { data: tableData, isLoading } = query
  const { mutate: markAsSeen } = useSaveSeenWalletMutation(apiBaseUrl)

  //profit rate
  //avg volume
  //
  const { columnVisibility, setColumnVisibility } = useColumnVisibility(
    useCallback(
      () => ({
        avg_volume: !protocols.includes(ProtocolKeys.HYPERLIQUID),
        roi: !protocols.includes(ProtocolKeys.HYPERLIQUID),
        Copy: env.NEXT_PUBLIC_QA_TESTING === "true",
      }),
      [protocols]
    )
  )

  const data = useMemo(() => {
    if (isLoading) {
      return Array(pageSize).fill({}) as TraderStats[]
    }

    if (isEmpty || !tableData) {
      return []
    }

    return tableData.response
  }, [isEmpty, isLoading, pageSize, tableData])

  const columnsData = useMemo(
    () =>
      isLoading
        ? columns.map((col) => ({ ...col, cell: () => <Skeleton className="h-5 w-full" /> }))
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

    await setParams({ page: 0, sortBy: headerName as PerpsSortType, sortDir: newSortDir })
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
    const isMouseMiddleClick = event.button === 1

    const url = `/perps/${row.wallet_address}${
      protocols.includes(ProtocolKeys.HYPERLIQUID) ? `?protocol=${ProtocolKeys.HYPERLIQUID}` : ""
    }`

    if (isCtrlClick || isMouseMiddleClick) {
      window.open(url, "_blank")
    } else {
      router.push(url)
    }

    if (authToken) {
      markAsSeen({ wallet: row.wallet_address })
    }
  }

  return (
    <PerpsTableScrollRefContext.Provider value={scrollRef}>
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
                    onSortClick={() => onHeaderClick(header.id)}
                    className={cn({
                      "w-8": header.id === "Favorites",
                      "min-w-28 flex-1": header.id === "Copy",
                      "min-w-36 flex-1": header.id !== "Copy" && header.id !== "Favorites",
                      "justify-end":
                        header.id !== "Trader" && header.id !== "Copy" && header.id !== "Favorites",
                    })}
                  />
                ))}
              </HeaderTableRow>
            ))}
          </TableHeader>
        </table>

        <Table wrapperRef={scrollRef}>
          <TableBody>
            {table.getRowModel().rows.length ? (
              table.getRowModel().rows.map((row) => (
                <TableRow key={row.id} onMouseDown={(e) => handleRowClick(row.original, e)}>
                  {row.getVisibleCells().map((cell) => (
                    <TableCell
                      key={cell.id}
                      onClick={(e) => cell.column.id === "Copy" && e.stopPropagation()}
                      className={cn({
                        "min-w-28 flex-1": cell.column.id === "Copy",
                        "min-w-36 flex-1":
                          cell.column.id !== "Copy" && cell.column.id !== "Favorites",
                        "p-0!": cell.column.id === "Favorites",
                        "justify-end":
                          cell.column.id !== "Trader" &&
                          cell.column.id !== "Copy" &&
                          cell.column.id !== "Favorites",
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
        </Table>

        <TableFooter
          page={page}
          pageSize={pageSize}
          pageCap={2}
          isLoading={isLoading}
          total={tableData?.total}
          hasData={Boolean(tableData)}
          setParams={setParams}
        />
      </TableWrapper>
    </PerpsTableScrollRefContext.Provider>
  )
}

export default PerpsTable
