"use client"

import { useCallback, useMemo } from "react"
import { usePathname } from "next/navigation"
import { flexRender, getCoreRowModel, useReactTable } from "@tanstack/react-table"
import { parseAsInteger, useQueryStates } from "nuqs"

import { useTradeActionsQuery } from "@shotgun/hooks/perps"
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
} from "~/components/ui/Table"

import { SortDir, TradeAction } from "@shotgun/types"
import { cn } from "@shotgun/utils"

import { perpsApiBaseUrl } from "~/constants"
import { useIsDesktop } from "~/context/ScreenWidthProvider"
import { columns } from "./columns"

const PAGE_SIZE = 20

interface Props {
  tradeId: string
}

const TradeActionsTable = ({ tradeId }: Props) => {
  const [{ page }, setParams] = useQueryStates({
    //todo
    page: parseAsInteger.withDefault(0),
  })

  const isDesktop = useIsDesktop()
  const pathname = usePathname()

  const { columnVisibility, setColumnVisibility } = useColumnVisibility(
    useCallback(
      () => ({
        Trader: pathname.includes("copy-trade"),
        "Copied By": pathname.includes("copy-trade"),
        "Size Delta": isDesktop,
        "Market Price": isDesktop,
      }),
      [isDesktop, pathname]
    )
  )

  const { data: tableData, isLoading } = useTradeActionsQuery(perpsApiBaseUrl, {
    id: tradeId,
    limit: PAGE_SIZE,
    offset: PAGE_SIZE * page,
  })

  const data = useMemo(() => {
    if (isLoading) {
      return Array(3).fill({}) as TradeAction[]
    }

    return tableData?.response.sort((a, b) => b.block_time - a.block_time) ?? []
  }, [isLoading, tableData])

  const columnsData = useMemo(
    () => (isLoading ? columns.map((col) => ({ ...col, cell: () => <Skeleton /> })) : columns),
    [isLoading]
  )

  const table = useReactTable<TradeAction>({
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
                  className={cn(header.id === "Tx" ? "w-12" : "flex-1", {
                    ["justify-end"]:
                      header.id === "Size Delta" ||
                      header.id === "Coll. Delta" ||
                      header.id === "Market Price",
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
              <TableRow key={row.id}>
                {row.getVisibleCells().map((cell) => (
                  <TableCell
                    key={cell.id}
                    className={cn(cell.column.id === "Tx" ? "w-12" : "flex-1", {
                      ["justify-end"]:
                        cell.column.id === "Size Delta" ||
                        cell.column.id === "Coll. Delta" ||
                        cell.column.id === "Market Price",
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
        setParams={setParams}
        page={page}
        pageSize={PAGE_SIZE}
        isLoading={isLoading}
        total={tableData?.total}
        hasData={Boolean(tableData)}
      />
    </>
  )
}

export default TradeActionsTable
