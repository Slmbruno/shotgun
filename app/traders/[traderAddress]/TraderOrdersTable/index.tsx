'use client'

import React, { useEffect, useMemo, useState } from 'react'
import Skeleton from 'react-loading-skeleton'
import { parseAsStringLiteral, useQueryState } from 'nuqs'
import { VisibilityState, flexRender, getCoreRowModel, useReactTable } from '@tanstack/react-table'

import { useTraderTradesQuery } from '../../../../hooks/queries'

import TradeDialog from '../../../orders/TradeDialog'
import TableFallback from '../../../../components/TableFallback'

import { columns } from './columns'
import { cn } from '../../../../utils'
import { TabSwitch } from '../../../../components/ui'
import { Trade, TradeStatus } from '../../../../types'
import { MarketKeys } from '../../../../constants/markets'

interface Props {
  address: string
  protocol: MarketKeys
}

const TraderOrdersTable = ({ address, protocol }: Props) => {
  const [showTradeModal, setShowTradeModal] = useState<Trade | null>(null)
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
    () =>
      isLoading ? columns.map((col) => ({ ...col, cell: () => <Skeleton width={60} /> })) : columns,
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

  return (
    <div>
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

      <div className="custom-scrollbar relative h-[610px] overflow-auto rounded-[10px] border border-border-background">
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

          <tbody className="relative grid h-full">
            {!isLoading && data.length === 0 ? (
              <TableFallback colSpan={columnsData.length} />
            ) : (
              table.getRowModel().rows.map((row, idx) => (
                <tr
                  key={row.id}
                  onClick={(e) => {
                    e.stopPropagation()
                    !isLoading && setShowTradeModal(row.original)
                  }}
                  className={cn(
                    'flex w-full cursor-pointer items-center hover:bg-hover',
                    idx > 0 && 'border-t border-border-background'
                  )}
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

                  {/* {showTradeModal === row.original.id && (
                    <TradeModal tradeId={row.original.id} onClose={() => setShowTradeModal(null)} />
                  )} */}
                  {showTradeModal && (
                    <TradeDialog
                      trade={showTradeModal}
                      open={showTradeModal !== null}
                      onClose={() => setShowTradeModal(null)}
                    />
                  )}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}

export default TraderOrdersTable
