"use client"

import React, { createContext, useCallback, useMemo, useRef } from "react"
import { useRouter } from "next/navigation"
import { UseQueryResult } from "@tanstack/react-query"
import { flexRender, getCoreRowModel, useReactTable } from "@tanstack/react-table"

import useSpotQueryState from "../../_hooks/useSpotQueryState"
import { useSaveSeenWalletMutation } from "@shotgun/hooks/account"
import { useColumnVisibility } from "~/hooks"

import { Skeleton } from "~/components/ui"
import {
  Table,
  TableBody,
  TableBodyContent,
  TableBodyRow,
  TableBodyWrapper,
  TableCell,
  TableFallback,
  TableFooter,
  TableHead,
  TableHeader,
  TableHeaderRow,
  TableWrapper,
} from "~/components/ui/Table"

import { SortDir } from "@shotgun/types"
import { Spot, SpotSortKey } from "@shotgun/types/spot"
import { useAccountStore, useSpotStore } from "@shotgun/zustand"

import { apiBaseUrl } from "~/constants"
import { env } from "~/env"
import { columns } from "./columns"

export const SpotTableScrollRefContext =
  createContext<React.RefObject<HTMLDivElement | null> | null>(null)

const getColumnClassName = (columnId: string) => {
  if (columnId === "Trader") {
    return "flex-[2]"
  }

  return "flex-1"
}

type Props = {
  query: UseQueryResult<{ response: Spot[]; total: number }, Error>
  isEmpty?: boolean
}

const SpotTable = ({ query, isEmpty = false }: Props) => {
  const [{ page, pageSize, sortBy, sortDir }, setParams] = useSpotQueryState()

  const { data, isLoading } = query
  const router = useRouter()
  const scrollRef = useRef<HTMLDivElement>(null)

  const authToken = useAccountStore((s) => s.authToken)
  const { resetPagination } = useSpotStore((s) => s.actions)

  const { mutate: markAsSeen } = useSaveSeenWalletMutation(apiBaseUrl)

  const { columnVisibility, setColumnVisibility } = useColumnVisibility(
    useCallback(
      () => ({
        Copy: env.NEXT_PUBLIC_QA_TESTING === "true",
      }),
      []
    )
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
  })

  const onHeaderClick = async (headerName: SpotSortKey) => {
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

    await setParams({ page: 0, sortBy: headerName as unknown as SpotSortKey, sortDir: newSortDir })
  }

  const handleRowClick = (row: Spot, event: React.MouseEvent) => {
    if (isLoading) return

    const isCtrlClick = event.ctrlKey || event.metaKey
    const isMouseMiddleClick = event.button === 1

    const url = `/traders/spot/${row.wallet_address}`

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
        <Table hasFooter>
          <TableHeader>
            {table.getHeaderGroups().map((headerGroup) => (
              <TableHeaderRow key={headerGroup.id}>
                {headerGroup.headers.map((header) => (
                  <TableHead
                    key={header.id}
                    header={header}
                    sortBy={sortBy}
                    sortDir={sortDir}
                    className={getColumnClassName(header.id)}
                    onSortClick={() => onHeaderClick(header.id as SpotSortKey)}
                  />
                ))}
              </TableHeaderRow>
            ))}
          </TableHeader>

          <TableBodyWrapper>
            <TableBody>
              <TableBodyContent>
                {table.getRowModel().rows.length ? (
                  table.getRowModel().rows.map((row) => (
                    <TableBodyRow key={row.id} onClick={(e) => handleRowClick(row.original, e)}>
                      {row.getVisibleCells().map((cell) => (
                        <TableCell
                          key={cell.id}
                          className={getColumnClassName(cell.column.id)}
                          onClick={(e) => cell.column.id === "Copy" && e.stopPropagation()}
                        >
                          {flexRender(cell.column.columnDef.cell, cell.getContext())}
                        </TableCell>
                      ))}
                    </TableBodyRow>
                  ))
                ) : (
                  <TableFallback />
                )}
              </TableBodyContent>
            </TableBody>
          </TableBodyWrapper>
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
