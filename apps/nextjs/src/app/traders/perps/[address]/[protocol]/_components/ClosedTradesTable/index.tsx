"use client"

import React, { useCallback, useMemo } from "react"
import { useRouter } from "next/navigation"
import { flexRender, getCoreRowModel, useReactTable } from "@tanstack/react-table"

import usePerpTraderParams from "../../_hooks/usePerpTraderParams"
import { useTraderTradesQuery } from "@shotgun/hooks/perps"
import { useHyperliquidQuery } from "@shotgun/hooks/perps/hyperliquid"
import { PerpsSortType } from "~/app/traders/perps/_hooks/usePerpsQueryState"
import { useColumnVisibility } from "~/hooks"

import { columns } from "~/app/(_qa-testing)/orders/_components/OrdersTable/columns"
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

interface Props {
  address: string
  protocol: PerpsProtocolKeys
}

const ClosedTradesTable = ({ address, protocol }: Props) => {
  const [{ page, pageSize, sortBy, sortDir }, setParams] = usePerpTraderParams()

  const router = useRouter()
  const isDesktop = useIsDesktop()

  const isHyperLiquid = useMemo(() => protocol === PerpsProtocolKeys.HYPERLIQUID, [protocol])

  const { columnVisibility, setColumnVisibility } = useColumnVisibility(
    useCallback(
      () => ({
        Trader: false,
        leverage: false,
        "Paid Fees": false,
        PnL: true,
        "Unr. PnL": false,
        "Liq. Price": false,
        Protocol: isDesktop,
        size: isDesktop,
        average_price: isDesktop,
        Fills: isHyperLiquid,
      }),
      [isDesktop, isHyperLiquid]
    )
  )

  const { data: perpsData, isLoading: isPerpsLoading } = useTraderTradesQuery(
    perpsApiBaseUrl,
    {
      address,
      protocol,
      isOpen: false,
      limit: pageSize,
      offset: page * pageSize,
      sortDir,
    },
    { enabled: !isHyperLiquid }
  )

  const { data: hyperLiquidData, isLoading: isHyperLiquidLoading } = useHyperliquidQuery(
    perpsApiBaseUrl,
    address as `0x${string}`,
    protocol
  )

  const tableData = useMemo(() => {
    if (isHyperLiquid) {
      return {
        response: hyperLiquidData?.trades.closed ?? [],
        total: hyperLiquidData?.trades.closed.length ?? 0,
      }
    }

    return perpsData
  }, [hyperLiquidData, isHyperLiquid, perpsData])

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

  const columnsData = useMemo(() => {
    return isLoading
      ? columns.map((col) => ({ ...col, cell: () => <Skeleton className="h-5 w-full" /> }))
      : columns
  }, [isLoading])

  const table = useReactTable<Trade>({
    data,
    columns: columnsData,
    state: { columnVisibility },
    getCoreRowModel: getCoreRowModel(),
    onColumnVisibilityChange: setColumnVisibility,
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
                  className={cn("flex-1", {
                    "justify-end": header.id === "actions" || header.id === "Fills",
                  })}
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
                        className={cn("flex-1 py-3!", {
                          "justify-end": cell.column.id === "actions" || cell.column.id === "Fills",
                        })}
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
          showPageSize={isDesktop}
          pageCap={isDesktop ? 3 : 1}
          label="Orders"
        />
      )}
    </TableWrapper>
  )
}

export default ClosedTradesTable
