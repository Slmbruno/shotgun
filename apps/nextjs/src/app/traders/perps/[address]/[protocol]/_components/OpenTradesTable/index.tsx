"use client"

import React, { useCallback, useMemo } from "react"
import { useRouter } from "next/navigation"
import { flexRender, getCoreRowModel, useReactTable } from "@tanstack/react-table"
import { parseAsInteger, parseAsString, parseAsStringEnum, useQueryStates } from "nuqs"

import { useTraderTradesQuery } from "@shotgun/hooks/perps"
import { useHyperliquidQuery } from "@shotgun/hooks/perps/hyperliquid"
import { PerpsSortType } from "~/app/traders/perps/_hooks/usePerpsQueryState"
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

import { SortDir, Trade } from "@shotgun/types"
import { PerpsProtocolKeys } from "@shotgun/types/protocols"
import { cn } from "@shotgun/utils"

import { perpsApiBaseUrl } from "~/constants"
import { useIsDesktop } from "~/context/ScreenWidthProvider"
import { env } from "~/env"
import { columns } from "./columns"

interface Props {
  address: string
  protocol: PerpsProtocolKeys
}

const OpenTradesTable = ({ address, protocol }: Props) => {
  const router = useRouter()
  const isDesktop = useIsDesktop()

  const isHyperLiquid = protocol === PerpsProtocolKeys.HYPERLIQUID

  const [{ page, pageSize, sortBy, sortDir }, setParams] = useQueryStates({
    page: parseAsInteger.withDefault(0),
    pageSize: parseAsInteger.withDefault(20),
    sortBy: parseAsString.withDefault("Date"),
    sortDir: parseAsStringEnum(Object.values(SortDir)).withDefault(SortDir.DESC),
  })

  const { columnVisibility, setColumnVisibility } = useColumnVisibility(
    useCallback(
      () => ({
        Protocols: env.NEXT_PUBLIC_DEV_ENV === "true",
        Size: isDesktop,
        Leverage: isDesktop,
        Health: isDesktop && protocol !== PerpsProtocolKeys.DYDX,
        Protocol: isDesktop,
        Fills: isHyperLiquid,
      }),
      [isDesktop, isHyperLiquid, protocol]
    )
  )

  const { data: perpsData, isLoading: isPerpsLoading } = useTraderTradesQuery(
    perpsApiBaseUrl,
    {
      address,
      protocol,
      isOpen: true,
      sortDir,
      limit: pageSize,
      offset: page * pageSize,
    },
    { enabled: !isHyperLiquid }
  )

  const { data: hyperLiquidData, isLoading: isHyperLiquidLoading } = useHyperliquidQuery(
    perpsApiBaseUrl,
    address,
    protocol
  )

  const tableData = useMemo(() => {
    if (isHyperLiquid) {
      return {
        response: hyperLiquidData?.trades.open ?? [],
        total: hyperLiquidData?.trades.open.length ?? 0,
      }
    }

    return perpsData
  }, [isHyperLiquid, hyperLiquidData, perpsData])

  const isLoading = useMemo(
    () => (isHyperLiquid ? isHyperLiquidLoading : isPerpsLoading),
    [isHyperLiquid, isHyperLiquidLoading, isPerpsLoading]
  )

  const data = useMemo(() => {
    if (isLoading) {
      return Array(10).fill({}) as Trade[]
    }

    return tableData?.response ?? []
  }, [isLoading, tableData])

  const columnsData = useMemo(
    () =>
      isLoading
        ? columns.map((col) => ({ ...col, cell: () => <Skeleton className="h-5 w-full" /> }))
        : columns,
    [isLoading]
  )

  const table = useReactTable<Trade>({
    data,
    columns: columnsData,
    state: { columnVisibility },
    onColumnVisibilityChange: setColumnVisibility,
    getCoreRowModel: getCoreRowModel(),
    manualPagination: true,
  })

  const handleRowClick = (e: React.MouseEvent<HTMLTableRowElement, MouseEvent>, trade: Trade) => {
    e.stopPropagation()

    if (isLoading) return

    router.push(`/trade/perps?asset=${trade.index_token.denom}`)
  }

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

    await setParams({ page: 0, sortBy: headerName as PerpsSortType, sortDir: newSortDir })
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
                  sortBy={sortBy}
                  sortDir={sortDir}
                  onSortClick={() => onHeaderClick(header.id)}
                  className={cn({
                    "flex-[1.5]":
                      header.id === "Asset" || header.id === "Type" || header.id === "Share",
                    "flex-[3]":
                      header.id !== "Asset" && header.id !== "Type" && header.id !== "Share",
                    ["justify-end"]: header.id === "actions" || header.id === "Fills",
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
                onClick={(e) => handleRowClick(e, row.original)}
                className="group even:bg-border-subtle/20 border-none!"
              >
                {row.getVisibleCells().map((cell) => (
                  <TableCell
                    key={cell.id}
                    className={cn("group py-3!", {
                      "flex-[1.5]": cell.column.id === "Asset" || cell.column.id === "Type",
                      "flex-[3]": cell.column.id !== "Asset" && cell.column.id !== "Type",
                      ["justify-end"]: cell.column.id === "actions" || cell.column.id === "Fills",
                    })}
                  >
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </TableCell>
                ))}
              </TableRow>
            ))
          ) : (
            <TableFallback text="No Open Orders" colSpan={columnsData.length} />
          )}
        </TableBody>
      </Table>

      {!isHyperLiquid && (
        <TableFooter
          page={page}
          pageSize={pageSize}
          isLoading={isLoading}
          total={tableData?.total}
          hasData={Boolean(tableData)}
          setParams={setParams}
          pageCap={isDesktop ? 3 : 1}
          showPageSize={isDesktop}
          label="Orders"
        />
      )}
    </>
  )
}

export default OpenTradesTable
