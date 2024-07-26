'use client'

import React, { useEffect, useMemo, useState } from 'react'
import { parseAsStringLiteral, useQueryState } from 'nuqs'
import { VisibilityState, flexRender, getCoreRowModel, useReactTable } from '@tanstack/react-table'

import { useTraderTradesQuery } from '../../../../hooks/queries'

import TradeDialog from '../../../orders/TradeDialog'
import TableFallback from '../../../../components/TableFallback'
import { Skeleton, TabSwitch } from '../../../../components/ui'

import { columns } from './columns'
import { cn } from '../../../../utils'
import { Trade, TradeStatus } from '../../../../types'
import { MarketKeys } from '../../../../constants/markets'

interface Props {
  address: string
  protocol: MarketKeys | null
}

const TraderOrdersTable = ({ address, protocol }: Props) => {
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [selectedTrade, setSelectedTrade] = useState<Trade | null>(null)
  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>({})

  const { data: tableData, isLoading } = useTraderTradesQuery(address, protocol)

  const [activeTab, setActiveTab] = useQueryState(
    'orders',
    parseAsStringLiteral(Object.values(TradeStatus)).withDefault(TradeStatus.OPEN)
  )

  const { openingPositions, closedPositions } = useMemo(() => {
    const openingPositions: Trade[] = []
    const closedPositions: Trade[] = []

    tableData?.filter((e) =>
      e.status === 'OPEN' ? openingPositions.push(e) : closedPositions.push(e)
    )

    if (openingPositions.length === 0 && closedPositions.length > 0) {
      setActiveTab(TradeStatus.CLOSE)
    }

    return { openingPositions, closedPositions }
  }, [setActiveTab, tableData])

  const data = useMemo<Trade[]>(() => {
    const activeTabData = activeTab === TradeStatus.OPEN ? openingPositions : closedPositions

    return isLoading ? Array(10).fill({}) : activeTabData
  }, [closedPositions, isLoading, openingPositions, activeTab])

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

  useEffect(() => {
    if (activeTab === TradeStatus.OPEN) {
      setColumnVisibility({ PnL: false, 'Liq. Price': true })
    } else {
      setColumnVisibility({ PnL: true, 'Liq. Price': false })
    }
  }, [activeTab, table])

  const handleRowClick = (e: React.MouseEvent<HTMLTableRowElement, MouseEvent>, trade: Trade) => {
    e.stopPropagation()

    if (isLoading) return

    setSelectedTrade(trade)
    setIsDialogOpen(true)
  }

  return (
    <div className="mb-8">
      <div className="mb-4 flex items-center justify-between lg:flex-col lg:items-start">
        <h2 className="text-base font-semibold">Orders</h2>

        <TabSwitch
          role="orders"
          activeTab={activeTab}
          onChange={setActiveTab}
          className="mb-4 w-fit"
          tabs={[
            { value: TradeStatus.OPEN, label: 'Open' },
            { value: TradeStatus.CLOSE, label: 'Closed' },
          ]}
        />
      </div>

      <div className="custom-scrollbar relative h-[610px] overflow-auto rounded-[10px] border border-border-background">
        <table className="size-full border-collapse">
          <thead className="sticky top-0 z-10 border-b border-border-background bg-background">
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
                          header.id === 'Leverage' ||
                          header.id === 'Paid Fees' ||
                          header.id === 'PnL' ||
                          header.id === 'size' ||
                          header.id === 'Liq. Price',
                      }
                    )}
                  >
                    {header.isPlaceholder ? null : (
                      <>{flexRender(header.column.columnDef.header, header.getContext())}</>
                    )}
                  </th>
                ))}
              </tr>
            ))}
          </thead>

          <tbody>
            {table.getRowModel().rows?.length ? (
              table.getRowModel().rows.map((row, index) => (
                <tr
                  key={row.id}
                  onClick={(e) => handleRowClick(e, row.original)}
                  className={cn('flex w-full cursor-pointer items-center hover:bg-hover', {
                    'border-t border-border-background': index > 0,
                  })}
                >
                  {row.getVisibleCells().map((cell) => (
                    <td
                      key={cell.id}
                      className={cn(
                        'flex truncate px-4 py-3 text-sm',
                        cell.column.id === 'expander' ? 'w-12' : 'flex-1',
                        {
                          ['justify-end']:
                            cell.column.id === 'Leverage' ||
                            cell.column.id === 'Paid Fees' ||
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
              ))
            ) : (
              <TableFallback colSpan={columnsData.length} />
            )}
          </tbody>
        </table>
      </div>

      {selectedTrade && (
        <TradeDialog
          trade={selectedTrade}
          isOpen={isDialogOpen}
          onClose={() => setIsDialogOpen(false)}
        />
      )}
    </div>
  )
}

export default TraderOrdersTable
