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

const getClassName = (id: string) =>
  cn({
    "flex-[2]": id === "Asset",
    "flex-[1.5]": id === "Type" || id === "Share",
    "flex-[3]": id !== "Asset" && id !== "Type" && id !== "Share",
    ["justify-end"]: id === "actions" || id === "Fills",
  })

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

  const handleRowClick = (e: React.MouseEvent<HTMLDivElement, MouseEvent>, trade: Trade) => {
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
    <TableWrapper>
      <Table hasFooter={!isHyperLiquid}>
        <TableHeader>
          {table.getHeaderGroups().map((headerGroup) => (
            <TableHeaderRow key={headerGroup.id}>
              {headerGroup.headers.map((header) => (
                <TableHead
                  key={header.id}
                  header={header}
                  sortBy={sortBy}
                  sortDir={sortDir}
                  onSortClick={() => onHeaderClick(header.id)}
                  className={getClassName(header.id)}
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
                  <TableBodyRow
                    key={row.id}
                    onClick={(e) => handleRowClick(e, row.original)}
                    className="group even:bg-border-subtle/20 border-none!"
                  >
                    {row.getVisibleCells().map((cell) => (
                      <TableCell
                        key={cell.id}
                        className={cn("group py-3!", getClassName(cell.column.id))}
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
    </TableWrapper>
  )
}

export default OpenTradesTable
