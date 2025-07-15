"use client"

import React, { useCallback, useMemo } from "react"
import { useRouter } from "next/navigation"
import { flexRender, getCoreRowModel, useReactTable } from "@tanstack/react-table"

import { useTopTradersQuery } from "@shotgun/hooks/trade"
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

import { TokenInfo, TopTrader } from "@shotgun/types/trending"
import { cn } from "@shotgun/utils"

import { solanaApiBaseUrl } from "~/constants"
import { env } from "~/env"
import { columns } from "./columns"

export type TopTraderWithTokenInfo = TopTrader & { tokenInfo: TokenInfo | undefined }
interface Props {
  address: string
  tokenData: TokenInfo | undefined
}

const TopTradersTable = ({ address, tokenData }: Props) => {
  const router = useRouter()
  const { columnVisibility, setColumnVisibility } = useColumnVisibility(
    useCallback(() => ({ Actions: env.NEXT_PUBLIC_DEV_ENV === "true" }), [])
  )

  const { data: tableData, isLoading } = useTopTradersQuery(solanaApiBaseUrl, {
    tokenAddress: address,
  })

  const data = useMemo(() => {
    if (isLoading) {
      return Array(10).fill({}) as TopTraderWithTokenInfo[]
    }

    return tableData?.map((e) => ({ ...e, tokenInfo: tokenData })) ?? []
  }, [isLoading, tableData, tokenData])

  const columnsData = useMemo(
    () =>
      isLoading
        ? columns.map((col) => ({ ...col, cell: () => <Skeleton className="h-5 w-full" /> }))
        : columns,
    [isLoading]
  )

  const table = useReactTable<TopTraderWithTokenInfo>({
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
    <>
      <table>
        <TableHeader>
          {table.getHeaderGroups().map((headerGroup) => (
            <HeaderTableRow key={headerGroup.id}>
              {headerGroup.headers.map((header) => (
                <TableHead
                  key={header.id}
                  header={header}
                  className={cn(header.id === "Rank" ? "w-12" : "flex-1")}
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
                onClick={(e) => handleClick(e, row.original.address)}
                onMouseUp={(e) => onMouseUp(e, row.original.address)}
              >
                {row.getVisibleCells().map((cell) => (
                  <TableCell
                    key={cell.id}
                    className={cn(cell.column.id === "Rank" ? "w-12" : "flex-1")}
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

export default TopTradersTable
