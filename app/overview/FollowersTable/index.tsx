'use client'

import React, { useMemo } from 'react'
import { flexRender, useReactTable, getCoreRowModel } from '@tanstack/react-table'
import { parseAsBoolean, parseAsInteger, parseAsStringLiteral, useQueryStates } from 'nuqs'

import { useTradesQuery } from '../../../hooks/queries'

import TableFallback from '../../../components/TableFallback'

import { cn } from '../../../utils'
import { columns } from './columns'
import { SortDir, Trade } from '../../../types'
import { MarketKeys } from '../../../constants/markets'
import { Skeleton } from '../../../components/ui'

const tradesSorting = ['open_block_time', 'size'] as const
export type TradesSortType = (typeof tradesSorting)[number]

interface Props {
  protocols: MarketKeys[]
}

const FollowersTable = ({ protocols }: Props) => {
  const [{ isOpen, page, pageSize, sortBy, sortDir }] = useQueryStates({
    isOpen: parseAsBoolean.withDefault(true),
    page: parseAsInteger.withDefault(0),
    pageSize: parseAsInteger.withDefault(5),
    sortBy: parseAsStringLiteral(tradesSorting).withDefault('size'),
    sortDir: parseAsStringLiteral(Object.values(SortDir)).withDefault(SortDir.DESC),
  })

  const { data: tableData, isLoading } = useTradesQuery(
    [],
    protocols,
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
    () =>
      isLoading
        ? columns.map((col) => ({ ...col, cell: () => <Skeleton className="h-6 w-full" /> }))
        : columns,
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
    <div className="custom-scrollbar relative h-full overflow-auto rounded-xl border border-border-background text-loss-focus">
      <table className="h-full w-full border-collapse">
        <thead className="sticky top-0 z-10 grid border-b border-border-background">
          {table.getHeaderGroups().map((headerGroup) => (
            <tr key={headerGroup.id} className="flex w-full">
              {headerGroup.headers.map((header) => (
                <th
                  key={header.id}
                  colSpan={header.colSpan}
                  className={cn(
                    'flex flex-1 truncate px-4 py-3 font-normal leading-none text-text-secondary',
                    {
                      ['justify-end']:
                        header.id === 'Followers' ||
                        header.id === 'PnL' ||
                        header.id === 'ROI' ||
                        header.id === 'Win Rate',
                    }
                  )}
                >
                  {!header.isPlaceholder && (
                    <div
                      className={cn(
                        'flex items-center gap-1 truncate',
                        header.column.getCanSort()
                          ? 'cursor-pointer select-none hover:text-text'
                          : 'pointer-events-none'
                      )}
                    >
                      {flexRender(header.column.columnDef.header, header.getContext())}
                    </div>
                  )}
                </th>
              ))}
            </tr>
          ))}
        </thead>

        <tbody>
          {!isLoading && data.length === 0 ? (
            <TableFallback colSpan={columnsData.length} />
          ) : (
            <>
              {table.getRowModel().rows.map((row, index) => (
                <tr key={row.id} className="flex w-full">
                  {row.getVisibleCells().map((cell) => (
                    <td
                      key={cell.id}
                      className={cn(
                        'flex flex-1 items-center truncate px-4 py-3',
                        index > 0 && 'border-t border-border-background',
                        {
                          ['justify-end']:
                            cell.column.id === 'Followers' ||
                            cell.column.id === 'PnL' ||
                            cell.column.id === 'ROI' ||
                            cell.column.id === 'Win Rate',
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
  )
}

export default FollowersTable
