'use client'

import React, { useEffect, useMemo, useState } from 'react'
import { Search } from 'react-feather'
import { parseAsBoolean, parseAsInteger, parseAsStringLiteral, useQueryStates } from 'nuqs'
import { flexRender, useReactTable, getCoreRowModel, VisibilityState } from '@tanstack/react-table'

import { useTradesQuery } from '../../../hooks/queries'

import TradeDialog from '../TradeDialog'
import TableFooter from '../../../components/TableFooter'
import TableFallback from '../../../components/TableFallback'
import FiltersDialog from '../../markets/MarketsTable/FiltersDialog'
import FiltersSelection from '../../markets/MarketsTable/FiltersSelection'
import { Input, Skeleton, TabSwitch } from '../../../components/ui'

import { cn } from '../../../utils'
import { columns } from './columns'
import { SortDir, Trade } from '../../../types'
import { MarketKeys } from '../../../constants/markets'

const tradesSorting = ['open_block_time', 'size'] as const
export type TradesSortType = (typeof tradesSorting)[number]

interface Props {
  pairs?: string[]
  protocols?: MarketKeys[]
  withFilters?: boolean
}

const OrdersTable = ({ withFilters = true, protocols = [], pairs = [] }: Props) => {
  const [activeTab, setActiveTab] = useState<'Perps' | 'Spot'>('Perps')
  const [inputValue, setInputValue] = useState('')
  const [selectedTokens, setSelectedTokens] = useState<string[]>([])
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [selectedTrade, setSelectedTrade] = useState<Trade | null>(null)
  const [selectedProtocols, setSelectedProtocols] = useState<MarketKeys[]>([])
  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>({})

  //TODO
  useEffect(() => {
    setSelectedTokens(pairs)
  }, [pairs])

  useEffect(() => {
    setSelectedProtocols(protocols)
  }, [protocols])

  const [{ isOpen, page, pageSize, sortBy, sortDir }, setParams] = useQueryStates({
    isOpen: parseAsBoolean.withDefault(true),
    page: parseAsInteger.withDefault(0),
    pageSize: parseAsInteger.withDefault(withFilters ? 20 : 10),
    sortBy: parseAsStringLiteral(tradesSorting).withDefault(
      withFilters ? 'open_block_time' : 'size'
    ),
    sortDir: parseAsStringLiteral(Object.values(SortDir)).withDefault(SortDir.DESC),
  })

  const { data: tableData, isLoading } = useTradesQuery(
    selectedTokens,
    selectedProtocols.length === 0 ? Object.values(MarketKeys) : selectedProtocols,
    isOpen,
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
    () => (isLoading ? columns.map((col) => ({ ...col, cell: () => <Skeleton /> })) : columns),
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

  // useEffect(() => {
  //   if (isOpen) {
  //     setColumnVisibility({ PnL: false, 'Liq. Price': true })
  //   } else {
  //     setColumnVisibility({ PnL: true, 'Liq. Price': false })
  //   }
  // }, [isOpen, table])

  const handleRowClick = (e: React.MouseEvent<HTMLTableRowElement, MouseEvent>, trade: Trade) => {
    e.stopPropagation()

    if (isLoading) return

    setSelectedTrade(trade)
    setIsDialogOpen(true)
  }

  return (
    <>
      {withFilters && (
        <div>
          <div className="flex justify-between px-4 py-[10px]">
            <div className="flex items-center gap-6">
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
                activeTab={String(isOpen)}
                onChange={(val) => setParams({ isOpen: val === 'true' })}
                role="trades_status"
                tabs={[
                  { value: 'true', label: 'Open' },
                  { value: 'false', label: 'Closed' },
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

            <FiltersDialog
              tokensState={[selectedTokens, setSelectedTokens]}
              protocolsState={[selectedProtocols, setSelectedProtocols]}
            />
          </div>

          <FiltersSelection
            tokensState={[selectedTokens, setSelectedTokens]}
            protocolsState={[selectedProtocols, setSelectedProtocols]}
          />
        </div>
      )}

      <div
        className={cn(
          'custom-scrollbar relative h-full overflow-auto border border-border-background',
          { 'rounded-t-[10px]': withFilters }
        )}
      >
        <table className="grid border-collapse">
          <thead className="sticky top-0 z-10 grid border-b border-border-background">
            {table.getHeaderGroups().map((headerGroup) => (
              <tr key={headerGroup.id} className="flex">
                {headerGroup.headers.map((header) => (
                  <th
                    key={header.id}
                    colSpan={header.colSpan}
                    className={cn(
                      'flex truncate px-4 py-3 font-normal leading-none text-text-secondary',
                      header.id === 'expander' ? 'w-12' : 'flex-1',
                      {
                        ['justify-end']:
                          header.id === 'PnL' ||
                          header.id === 'size' ||
                          header.id === 'Leverage' ||
                          header.id === 'Paid Fees' ||
                          header.id === 'Liq. Price',
                        ['bg-background']: withFilters,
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
            {table.getRowModel().rows?.length ? (
              table.getRowModel().rows.map((row, index) => (
                <tr
                  key={row.id}
                  onClick={(e) => handleRowClick(e, row.original)}
                  className="flex w-full cursor-pointer hover:bg-hover"
                >
                  {row.getVisibleCells().map((cell) => (
                    <td
                      key={cell.id}
                      className={cn(
                        'flex items-center truncate px-4 py-3',
                        cell.column.id === 'expander' ? 'w-12' : 'flex-1',
                        {
                          ['justify-end']:
                            cell.column.id === 'PnL' ||
                            cell.column.id === 'size' ||
                            cell.column.id === 'Leverage' ||
                            cell.column.id === 'Paid Fees' ||
                            cell.column.id === 'Liq. Price',
                          ['border-t border-border-background']: index > 0,
                        }
                      )}
                    >
                      {flexRender(cell.column.columnDef.cell, cell.getContext())}
                    </td>
                  ))}
                </tr>
              ))
            ) : (
              <TableFallback colSpan={columnsData.length} />
            )}
          </tbody>
        </table>
      </div>

      {withFilters && (
        <TableFooter
          page={page}
          pageSize={pageSize}
          isLoading={isLoading}
          total={tableData?.total}
          hasData={Boolean(tableData)}
          setParams={setParams}
        />
      )}

      {selectedTrade && (
        <TradeDialog
          trade={selectedTrade}
          isOpen={isDialogOpen}
          onClose={() => setIsDialogOpen(false)}
        />
      )}
    </>
  )
}

export default OrdersTable
