'use client'

import React, { useEffect, useMemo, useState } from 'react'
import {
  flexRender,
  useReactTable,
  getCoreRowModel,
  VisibilityState,
  getExpandedRowModel,
} from '@tanstack/react-table'
import { Search } from 'react-feather'
import Skeleton from 'react-loading-skeleton'
import { parseAsInteger, parseAsStringLiteral, useQueryStates } from 'nuqs'

import { useTradesQuery } from '../../../hooks/queries'

import TradeDialog from '../TradeDialog'
import { Input, TabSwitch } from '../../../components/ui'
import TableFooter from '../../../components/TableFooter'
import TableFallback from '../../../components/TableFallback'

import { cn } from '../../../utils'
import { columns } from './columns'
import { MarketKeys } from '../../../constants/markets'
import { SortDir, Trade, TradeStatus } from '../../../types'

const tradesSorting = ['open_block_time', 'size'] as const
export type TradesSortType = (typeof tradesSorting)[number]

interface Props {
  pairs?: string[]
  isCompactTable?: boolean
  protocols?: MarketKeys[]
}

const OrdersTable = ({ isCompactTable = false, protocols = [], pairs = [] }: Props) => {
  const [activeTab, setActiveTab] = useState<'Perps' | 'Spot'>('Perps')
  const [inputValue, setInputValue] = useState('')
  const [selectedTokens] = useState(pairs)
  const [selectedProtocols] = useState(protocols)
  const [showTradeModal, setShowTradeModal] = useState<Trade | null>(null)
  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>({})

  const [{ ordersTab, page, pageSize, sortBy, sortDir }, setParams] = useQueryStates({
    ordersTab: parseAsStringLiteral(Object.values(TradeStatus)).withDefault(TradeStatus.OPEN),
    page: parseAsInteger.withDefault(0),
    pageSize: parseAsInteger.withDefault(20),
    sortBy: parseAsStringLiteral(tradesSorting).withDefault(
      isCompactTable ? 'size' : 'open_block_time'
    ),
    sortDir: parseAsStringLiteral(Object.values(SortDir)).withDefault(SortDir.DESC),
  })

  const { data: tableData, isLoading } = useTradesQuery(
    selectedTokens,
    selectedProtocols,
    ordersTab,
    sortBy,
    sortDir,
    pageSize,
    pageSize * page
  )

  const data = useMemo(
    () => (isLoading ? Array(pageSize).fill({}) : tableData?.response || []),
    [isLoading, pageSize, tableData]
  )

  const columnsData = useMemo(
    () =>
      isLoading
        ? columns.map((col, index) => ({
            ...col,
            cell: () => (
              <Skeleton
                count={index === 0 || index === 1 ? 2 : 1}
                className="w-full min-w-[100px] flex-1"
              />
            ),
          }))
        : columns,
    [isLoading]
  )

  const table = useReactTable<Trade>({
    data,
    columns: columnsData,
    state: { columnVisibility },

    getRowCanExpand: () => true,
    getCoreRowModel: getCoreRowModel(),
    getExpandedRowModel: getExpandedRowModel(),
    onColumnVisibilityChange: setColumnVisibility,

    debugTable: true,
    manualPagination: true,
  })

  useEffect(() => {
    if (ordersTab === TradeStatus.OPEN) {
      setColumnVisibility({ PnL: false, 'Liq. Price': true })
    } else {
      setColumnVisibility({ PnL: true, 'Liq. Price': false })
    }
  }, [ordersTab, table])

  return (
    <>
      {!isCompactTable && (
        <div className="flex items-center gap-6 px-4 py-[10px]">
          <TabSwitch
            activeTab={activeTab}
            tabs={[
              { value: 'Perps', label: 'Perps' },
              { value: 'Spot', label: 'Spot' },
            ]}
            role="perps"
            onChange={setActiveTab}
          />

          <TabSwitch
            activeTab={ordersTab}
            onChange={(val) => setParams({ ordersTab: val })}
            role="trades_status"
            tabs={[
              { value: TradeStatus.OPEN, label: 'Open' },
              { value: TradeStatus.CLOSE, label: 'Closed' },
            ]}
          />

          <Input
            prefix={<Search size={16} className="stroke-text-secondary" />}
            value={inputValue}
            className="w-[300px] bg-transparent"
            inputClassname="!placeholder:text-text-muted"
            placeholder="Search for a trader address"
            onChange={(e) => setInputValue(e.target.value)}
          />
        </div>
      )}

      <div className="custom-scrollbar relative h-full overflow-auto rounded-t-[10px] border border-border-background">
        <table className="grid border-collapse">
          <thead className="sticky top-0 z-10 grid border-b border-border-background">
            {table.getHeaderGroups().map((headerGroup) => (
              <tr key={headerGroup.id} className="flex w-full">
                {headerGroup.headers.map((header) => (
                  <th
                    key={header.id}
                    colSpan={header.colSpan}
                    className={cn(
                      'flex truncate px-4 py-3 font-normal leading-none text-text-secondary',
                      header.id === 'expander' ? 'w-12' : 'flex-1',
                      {
                        ['justify-end']:
                          header.id === 'Leverage' ||
                          header.id === 'Fees' ||
                          header.id === 'PnL' ||
                          header.id === 'size' ||
                          header.id === 'Liq. Price',
                        ['bg-background']: !isCompactTable,
                      }
                    )}
                  >
                    {!header.isPlaceholder && (
                      <div
                        onClick={() => {
                          setParams({
                            sortBy: header.id as TradesSortType,
                            sortDir:
                              sortBy === header.id
                                ? sortDir === SortDir.ASC
                                  ? SortDir.DESC
                                  : sortDir === SortDir.DESC
                                    ? SortDir.ASC
                                    : SortDir.DESC
                                : SortDir.DESC,
                          })
                        }}
                        className={cn(
                          'flex items-center gap-1 truncate',
                          header.column.getCanSort()
                            ? 'cursor-pointer select-none hover:text-text'
                            : 'pointer-events-none'
                        )}
                      >
                        {flexRender(header.column.columnDef.header, header.getContext())}

                        {header.column.getCanSort() && (
                          <>
                            {sortBy === header.id ? (
                              <>
                                {/* {sortDir === 'asc' ? (
                                  <SortingDown size={12} />
                                ) : sortDir === 'desc' ? (
                                  <SortingUp size={12} />
                                ) : (
                                  <SortingDefault size={12} />
                                )} */}
                              </>
                            ) : (
                              <></> // <SortingDefault size={12} />
                            )}
                          </>
                        )}
                      </div>
                    )}
                  </th>
                ))}
              </tr>
            ))}
          </thead>

          <tbody className="relative grid h-full">
            {!isLoading && data.length === 0 ? (
              <TableFallback colSpan={columnsData.length} />
            ) : (
              <>
                {table.getRowModel().rows.map((row) => (
                  <tr
                    key={row.id}
                    onClick={(e) => {
                      e.stopPropagation()
                      !isLoading && setShowTradeModal(row.original)
                    }}
                    className="flex w-full cursor-pointer hover:bg-hover"
                  >
                    {row.getVisibleCells().map((cell) => (
                      <td
                        key={cell.id}
                        className={cn(
                          'flex items-center truncate border-b border-border-background px-4 py-3',
                          cell.column.id === 'expander' ? 'w-12' : 'flex-1',
                          {
                            ['justify-end']:
                              cell.column.id === 'Leverage' ||
                              cell.column.id === 'Fees' ||
                              cell.column.id === 'PnL' ||
                              cell.column.id === 'size' ||
                              cell.column.id === 'Liq. Price',
                          }
                        )}
                      >
                        {flexRender(cell.column.columnDef.cell, cell.getContext())}
                      </td>
                    ))}
                  </tr>
                ))}
              </>
            )}
          </tbody>
        </table>
      </div>

      {!isCompactTable && (
        <TableFooter
          page={page}
          pageSize={pageSize}
          isLoading={isLoading}
          total={tableData?.total}
          hasData={Boolean(tableData)}
          setParams={setParams}
        />
      )}

      {showTradeModal && (
        <TradeDialog
          trade={showTradeModal}
          open={showTradeModal !== null}
          onClose={() => setShowTradeModal(null)}
        />
      )}
    </>
  )
}

export default OrdersTable
