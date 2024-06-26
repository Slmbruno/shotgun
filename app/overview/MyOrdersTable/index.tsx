'use client'

import React, { useMemo } from 'react'
import Skeleton from 'react-loading-skeleton'
import { parseAsStringLiteral, useQueryState } from 'nuqs'
import { flexRender, getCoreRowModel, useReactTable } from '@tanstack/react-table'

import { useTraderTradesQuery } from '../../../hooks/queries'

import TableFallback from '../../../components/TableFallback'

import { cn } from '../../../utils'
import { columns } from './columns'
import { Trade, TradeStatus } from '../../../types'
import { MarketKeys } from '../../../constants/markets'

interface Props {
  address: string
  protocol: MarketKeys
}

const MyOrdersTable = ({ address, protocol }: Props) => {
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
    getCoreRowModel: getCoreRowModel(),
    debugTable: true,
    manualPagination: true,
  })

  return (
    <div className="custom-scrollbar relative overflow-auto">
      <table className="grid border-collapse">
        <tbody className="relative grid h-full">
          {!isLoading && data.length === 0 ? (
            <TableFallback colSpan={columnsData.length} />
          ) : (
            table.getRowModel().rows.map((row, idx) => (
              <tr
                key={row.id}
                className={cn(
                  'flex w-full cursor-pointer items-center hover:bg-hover',
                  idx > 0 && 'border-t border-border-background'
                )}
              >
                {row.getVisibleCells().map((cell) => (
                  <td key={cell.id} className={cn('flex flex-1 truncate px-4 py-3 text-sm')}>
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </td>
                ))}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  )
}

export default MyOrdersTable
