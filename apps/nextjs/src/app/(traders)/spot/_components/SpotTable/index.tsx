"use client"

import React, { createContext, useCallback, useMemo, useRef } from "react"
import { useRouter } from "next/navigation"
import { UseQueryResult } from "@tanstack/react-query"
import { flexRender, getCoreRowModel, useReactTable } from "@tanstack/react-table"

import useSpotQueryState, { SpotSortType } from "../../_hooks/useSpotQueryState"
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

import { SortDir } from "@shotgun/types"
import { Spot } from "@shotgun/types/spot"
import { cn } from "@shotgun/utils"
import { useAccountStore, useSpotStore } from "@shotgun/zustand"

import { apiBaseUrl } from "~/constants"
import { env } from "~/env"
import { columns } from "./columns"

type Props = {
  query: UseQueryResult<{ response: Spot[]; total: number }, Error>
  isEmpty?: boolean
}

export const SpotTableScrollRefContext =
  createContext<React.RefObject<HTMLDivElement | null> | null>(null)

const SpotTable = ({ query, isEmpty = false }: Props) => {
  const [{ page, pageSize, sortBy, sortDir }, setParams] = useSpotQueryState()

  const { data, isLoading } = query
  const scrollRef = useRef<HTMLDivElement>(null)
  const router = useRouter()

  const authToken = useAccountStore((s) => s.authToken)
  const { resetPagination } = useSpotStore((s) => s.actions)

  const { mutate: markAsSeen } = useSaveSeenWalletMutation(apiBaseUrl)

  const { columnVisibility, setColumnVisibility } = useColumnVisibility(
    useCallback(() => ({ Copy: env.NEXT_PUBLIC_QA_TESTING === "true" }), [])
  )

  const tableData = useMemo(() => {
    if (isLoading) {
      return Array(pageSize).fill({}) as Spot[]
    }

    if (isEmpty || !data) {
      return []
    }

    return data.response
  }, [data, isEmpty, isLoading, pageSize])

  const columnsData = useMemo(
    () =>
      isLoading
        ? columns.map((col) => ({ ...col, cell: () => <Skeleton className="h-5 w-full" /> }))
        : columns,
    [isLoading]
  )

  const table = useReactTable<Spot>({
    data: tableData,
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

    await setParams({ page: 0, sortBy: headerName as SpotSortType, sortDir: newSortDir })
  }

  const handleRowClick = (row: Spot, event: React.MouseEvent) => {
    if (isLoading) return

    const isCtrlClick = event.ctrlKey || event.metaKey
    const isMouseMiddleClick = event.button === 1

    const url = `/spot/${row.wallet_address}`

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
    <SpotTableScrollRefContext.Provider value={scrollRef}>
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
                    colSpan={header.colSpan}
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
                        "p-0!": cell.column.id === "Favorites",
                        "min-w-36 flex-1":
                          cell.column.id !== "Copy" && cell.column.id !== "Favorites",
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
              <TableFallback colSpan={columns.length} />
            )}
          </TableBody>
        </Table>

        <TableFooter
          page={page}
          pageSize={pageSize}
          isLoading={isLoading}
          total={data?.total}
          hasData={Boolean(tableData)}
          setParams={setParams}
        />
      </TableWrapper>
    </SpotTableScrollRefContext.Provider>
  )
}

export default SpotTable
