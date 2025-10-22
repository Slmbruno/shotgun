"use client"

import React, { useCallback, useMemo } from "react"
import { useRouter } from "next/navigation"
import { flexRender, getCoreRowModel, useReactTable } from "@tanstack/react-table"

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
  TableHead,
  TableHeader,
  TableHeaderRow,
} from "~/components/ui/Table"

import { TokenInfo, TopTrader } from "@shotgun/types/trending"
import { cn } from "@shotgun/utils"

import { env } from "~/env"
import useSpotTradingStore from "../../useSpotTradingStore"
import { columns } from "./columns"

const getClassName = (id: string) => {
  return cn(
    id === "Rank" ? "w-12" : id === "Trader" || id === "Remaining" ? "flex-1" : "flex-[0.5]"
  )
}

interface Props {
  tokenData: TokenInfo | undefined
}

const TopTradersTable = ({ tokenData }: Props) => {
  const router = useRouter()
  const { columnVisibility, setColumnVisibility } = useColumnVisibility(
    useCallback(() => ({ Actions: env.NEXT_PUBLIC_DEV_ENV === "true" }), [])
  )

  const { topTraders: tableData, isTopTradersLoading: isLoading } = useSpotTradingStore()

  const data = useMemo(() => {
    if (isLoading) {
      return Array.from({ length: 10 }, () => ({})) as TopTrader[]
    }

    const mappedData = tableData?.map((e) => ({ ...e, tokenInfo: tokenData })) ?? []

    return mappedData.sort((a, b) => {
      if (a.tag && !b.tag) return -1
      if (!a.tag && b.tag) return 1
      return b.pnl - a.pnl
    })
  }, [isLoading, tableData, tokenData])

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
    <Table>
      <TableHeader>
        {table.getHeaderGroups().map((headerGroup) => (
          <TableHeaderRow key={headerGroup.id}>
            {headerGroup.headers.map((header) => (
              <TableHead key={header.id} header={header} className={getClassName(header.id)} />
            ))}
          </TableHeaderRow>
        ))}
      </TableHeader>

      <TableBodyWrapper>
        <TableBody>
          <TableBodyContent>
            {table.getRowModel().rows.length ? (
              table.getRowModel().rows.map((row) => (
                <TableBodyRow
                  key={row.id}
                  onClick={(e) => handleClick(e, row.original.address)}
                  onMouseUp={(e) => onMouseUp(e, row.original.address)}
                  className="even:bg-border-subtle/20 border-none!"
                >
                  {row.getVisibleCells().map((cell) => (
                    <TableCell key={cell.id} className={getClassName(cell.column.id)}>
                      {flexRender(cell.column.columnDef.cell, cell.getContext())}
                    </TableCell>
                  ))}
                </TableBodyRow>
              ))
            ) : (
              <TableFallback text="No Trades Found" />
            )}
          </TableBodyContent>
        </TableBody>
      </TableBodyWrapper>
    </Table>
  )
}

export default TopTradersTable
