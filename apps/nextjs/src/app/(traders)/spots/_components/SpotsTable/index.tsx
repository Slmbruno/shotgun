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

import { SortDir } from "@shotgun/types"
import { Spot } from "@shotgun/types/spots"
import { cn } from "@shotgun/utils"
import { useSpotsStore } from "@shotgun/zustand"

import { env } from "~/env"
import { useAccountStore } from "~/stores"
import { columns } from "./columns"

export const sortByArray = ["roi", "pnl", "wins"] as const

type SortType = (typeof sortByArray)[number]

type Props = {
  data?: { response: Spot[]; total: number }
  isLoading: boolean
}

const SpotsTable = ({ data, isLoading }: Props) => {
  const router = useRouter()

  const wallet = useAccountStore((s) => s.wallet)
  const pagination = useSpotsStore((s) => s.pagination)
  const { resetPagination } = useSpotsStore((s) => s.actions)

  const lastSeenTraders = useAccountStore((s) => s.lastSeenTraders)
  const { setLastSeenTraders } = useAccountStore((s) => s.actions)

  // const tableContainerRef = useRef<HTMLDivElement>(null)

  const [{ page, pageSize, sortBy, sortDir /* favorites */ }, setParams] = useQueryStates({
    // TODO: DUPLICATED =>  pass to props & check similar files
    page: parseAsInteger.withDefault(0),
    pageSize: parseAsInteger.withDefault(30),
    sortBy: parseAsStringLiteral(sortByArray).withDefault("pnl"),
    sortDir: parseAsStringLiteral(Object.values(SortDir)).withDefault(SortDir.DESC),
    favorites: parseAsBoolean,
  })

  const { columnVisibility, setColumnVisibility } = useColumnVisibility(
    useCallback(
      () => ({
        "Unrealized PnL": env.NEXT_PUBLIC_DEV_ENV === "true",
        "Unrealized ROI": env.NEXT_PUBLIC_DEV_ENV === "true",
        Copy: env.NEXT_PUBLIC_QA_TESTING === "true",
      }),
      []
    )
  )

  const tableData = useMemo(() => {
    if (isLoading) {
      return Array(pageSize).fill({}) as Spot[]
    }

    return data?.response ?? []
  }, [isLoading, pageSize, data])

  const columnsData = useMemo(
    () =>
      isLoading
        ? columns.map((col) => ({ ...col, cell: () => <Skeleton className="h-9 w-full" /> }))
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

  const handleRowClick = (row: Spot, event: React.MouseEvent) => {
    if (isLoading) return

    const isCtrlClick = event.ctrlKey || event.metaKey

    const url = `/spots/${row.wallet_address}`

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
                  colSpan={header.colSpan}
                  onClick={() => onHeaderClick(header.id)}
                  className={cn({
                    "min-w-28 flex-1": header.id === "Copy",
                    "w-10 lg:w-12": header.id === "Favorites",
                    "w-full": header.id === "Trader Address",
                    "min-w-36 flex-1 justify-end":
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
                  // "opacity-60":
                  //   lastSeenTraders[row.original.wallet_address] &&
                  //   !favorites &&
                  //   row.original.wallet_address !== wallet?.address,
                })}
              >
                {row.getVisibleCells().map((cell) => (
                  <TableCell
                    key={cell.id}
                    onClick={(e) => cell.column.id === "Copy" && e.stopPropagation()}
                    className={cn({
                      "min-w-28 flex-1": cell.column.id === "Copy",
                      "w-10 lg:w-12": cell.column.id === "Favorites",
                      "w-full": cell.column.id === "Trader Address",
                      "min-w-36 flex-1 justify-end":
                        cell.column.id !== "Trader Address" &&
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
        {/* </TableContainerProvider> */}
      </Table>

      <TableFooter
        page={page}
        pageSize={pageSize}
        isLoading={false}
        total={data?.total}
        hasData={true}
        setParams={setParams}
      />
    </TableWrapper>
  )
}

export default SpotsTable
