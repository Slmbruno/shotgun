"use client"

import { useCallback, useEffect, useMemo, useState } from "react"
import { flexRender, getCoreRowModel, useReactTable } from "@tanstack/react-table"
import {
  parseAsBoolean,
  parseAsInteger,
  parseAsString,
  parseAsStringLiteral,
  useQueryStates,
} from "nuqs"

import { useTradesQuery } from "@shotgun/hooks/perps"
import { useColumnVisibility } from "~/hooks"

import TradeDetailsSheet from "../../../../(traders)/perps/_components/PerpsTradeDetailsSheet"
import { FiltersDialog } from "~/app/(_qa-testing)/markets/_components"
import PerpsSwitch from "~/components/PerpsSwitch"
import { Skeleton, TabSwitch } from "~/components/ui"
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

import { SortDir, Trade } from "@shotgun/types"
import { PerpsProtocolKeys } from "@shotgun/types/protocols"
import { cn } from "@shotgun/utils"

import { perpsApiBaseUrl } from "~/constants"
import { envEnabledProtocols } from "~/constants/protocols"
import { useIsDesktop } from "~/context/ScreenWidthProvider"
import { env } from "~/env"
import { columns } from "./columns"

const tradesSorting = ["open_block_time", "size"] as const
export type TradesSortType = (typeof tradesSorting)[number]

interface Props {
  tokens?: string[]
  protocols?: PerpsProtocolKeys[]
  withFilters?: boolean
}

const OrdersTable = ({ withFilters = true, protocols = [], tokens = [] }: Props) => {
  const [selectedTokens, setSelectedTokens] = useState<string[]>(tokens)
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [selectedTrade, setSelectedTrade] = useState<Trade | null>(null)
  const [selectedProtocols, setSelectedProtocols] = useState<PerpsProtocolKeys[]>(protocols)

  const isDesktop = useIsDesktop()

  const [{ isOpen, page, pageSize, sortBy, sortDir, tradeId }, setParams] = useQueryStates({
    isOpen: parseAsBoolean.withDefault(true),
    page: parseAsInteger.withDefault(0),
    pageSize: parseAsInteger.withDefault(20),
    sortBy: parseAsStringLiteral(tradesSorting).withDefault(
      withFilters ? "open_block_time" : "size"
    ),
    sortDir: parseAsStringLiteral(Object.values(SortDir)).withDefault(SortDir.DESC),
    tradeId: parseAsString,
  })

  const { columnVisibility, setColumnVisibility } = useColumnVisibility(
    useCallback(
      () => ({
        PnL: !isOpen,
        "Unr. PnL": isOpen,
        "Liq. Price": isOpen && isDesktop,
        Trader: withFilters,
        leverage: isDesktop,
        "Paid Fees": isDesktop,
        Protocols: env.NEXT_PUBLIC_DEV_ENV === "true",
      }),
      [isDesktop, isOpen, withFilters]
    )
  )

  const { data: tableData, isLoading } = useTradesQuery(perpsApiBaseUrl, {
    tokens: selectedTokens,
    protocols: selectedProtocols.length === 0 ? envEnabledProtocols : selectedProtocols,
    isOpen,
    sortBy,
    sortDir,
    limit: pageSize,
    offset: pageSize * page,
  })

  const data = useMemo(() => {
    if (isLoading) {
      return Array(pageSize).fill({}) as Trade[]
    }

    return tableData?.response ?? []
  }, [isLoading, pageSize, tableData])

  const columnsData = useMemo(
    () =>
      isLoading
        ? columns.map((col) => ({ ...col, cell: () => <Skeleton className="flex h-8 flex-1" /> }))
        : columns,
    [isLoading]
  )

  const table = useReactTable<Trade>({
    data,
    columns: columnsData,
    state: { columnVisibility },
    getCoreRowModel: getCoreRowModel(),
    onColumnVisibilityChange: setColumnVisibility,
    debugTable: true,
    manualPagination: true,
  })

  // Automatically open the trade details sheet if tradeId is in the URL
  useEffect(() => {
    if (!tradeId || !tableData) return

    const trade = tableData.response.find((trade) => trade.id === tradeId)

    if (trade) {
      setSelectedTrade(trade)
      setIsDialogOpen(true)
    }
  }, [tradeId, tableData])

  const handleRowClick = async (
    e: React.MouseEvent<HTMLTableRowElement, MouseEvent>,
    trade: Trade
  ) => {
    e.stopPropagation()

    if (isLoading) return

    setIsDialogOpen(true)
    setSelectedTrade(trade)
    await setParams({ tradeId: trade.id })
  }

  const handleDialogClose = async () => {
    setIsDialogOpen(false)
    await setParams({ tradeId: null })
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

    await setParams({ sortBy: headerName as TradesSortType, sortDir: newSortDir })
  }

  return (
    <>
      {withFilters && (
        <div className="flex justify-between gap-3 px-4 py-3 lg:px-0 lg:pt-0">
          <div className="flex w-full items-center justify-between gap-6 lg:justify-start">
            <PerpsSwitch />

            <TabSwitch
              role="trades_status"
              activeTab={String(isOpen)}
              onChange={(val) => setParams({ isOpen: val === "true", page: 0 })}
              tabs={[
                { value: "true", label: "Open" },
                { value: "false", label: "Closed" },
              ]}
              size={isDesktop ? "md" : "sm"}
            />
          </div>

          <FiltersDialog
            tokensState={[selectedTokens, setSelectedTokens]}
            protocolsState={[selectedProtocols, setSelectedProtocols]}
          />
        </div>
      )}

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
                    onClick={() => onHeaderClick(header.id)}
                    className={cn(
                      header.id === "open_block_time"
                        ? "flex-[0.25]"
                        : header.id === "Entry"
                          ? "flex-1 lg:flex-2"
                          : "flex-1",
                      {
                        ["justify-end"]:
                          header.id !== "Entry" &&
                          header.id !== "Protocol" &&
                          header.id !== "Trader",
                      }
                    )}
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
                <TableRow key={row.id} onClick={(e) => handleRowClick(e, row.original)}>
                  {row.getVisibleCells().map((cell) => (
                    <TableCell
                      key={cell.id}
                      className={cn(
                        cell.column.id === "open_block_time"
                          ? "flex-[0.25]"
                          : cell.column.id === "Entry"
                            ? "flex-1 lg:flex-2"
                            : "flex-1",
                        {
                          ["justify-end"]:
                            cell.column.id !== "Protocol" &&
                            cell.column.id !== "Entry" &&
                            cell.column.id !== "Trader",
                        }
                      )}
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

        {withFilters && (
          <TableFooter
            page={page}
            pageSize={pageSize}
            isLoading={isLoading}
            total={tableData?.total}
            hasData={Boolean(tableData)}
            setParams={setParams}
            label="Orders"
          />
        )}

        {selectedTrade && (
          <TradeDetailsSheet
            key={selectedTrade.id}
            trade={selectedTrade}
            isOpen={isDialogOpen}
            onClose={handleDialogClose}
          />
        )}
      </TableWrapper>
    </>
  )
}

export default OrdersTable
