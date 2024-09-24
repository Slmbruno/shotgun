'use client'

import React, { useMemo } from 'react'
import { flexRender, useReactTable, getCoreRowModel } from '@tanstack/react-table'

import { useTradersQuery } from '../../../hooks/queries'

import { Skeleton } from '../../../components/ui'
import TableFallback from '../../../components/TableFallback'

import { cn } from '../../../utils'
import { columns } from './columns'
import { SortDir, Tier, TraderStats } from '../../../types'
import { ProtocolKeys } from '../../../constants/protocols'

const PAGE_SIZE = 5

type Props = {
  protocol: ProtocolKeys | null
}

const FollowersTable = ({ protocol }: Props) => {
  const { data: tableData, isLoading } = useTradersQuery(
    Tier.ALL_TIME,
    'number_followers',
    SortDir.DESC,
    0,
    PAGE_SIZE,
    protocol ? [protocol] : [],
    [],
    []
  )

  const data = useMemo(
    () => (isLoading ? Array(PAGE_SIZE).fill({}) : tableData?.response || []),
    [isLoading, tableData]
  )

  const columnsData = useMemo(
    () =>
      isLoading
        ? columns.map((col) => ({ ...col, cell: () => <Skeleton className="h-6 w-full" /> }))
        : columns,
    [isLoading]
  )

  const table = useReactTable<TraderStats>({
    data,
    columns: columnsData,
    getCoreRowModel: getCoreRowModel(),
    debugTable: true,
    manualPagination: true,
  })

  return (
    <div className="custom-scrollbar relative h-full overflow-auto rounded-xl border border-border-background">
      <table className="size-full border-collapse">
        <thead className="sticky top-0 z-10 border-b border-border-background text-xxs lg:text-sm">
          {table.getHeaderGroups().map((headerGroup) => (
            <tr key={headerGroup.id} className="flex border-y border-border-secondary">
              {headerGroup.headers.map((header) => (
                <th
                  key={header.id}
                  colSpan={header.colSpan}
                  className={cn(
                    'flex truncate px-3 py-1.5 font-normal text-text-secondary lg:px-4 lg:py-3 lg:leading-none',
                    header.id === '#' ? 'w-10' : 'flex-1',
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

        <tbody className="text-xs lg:text-sm">
          {table.getRowModel().rows?.length ? (
            table.getRowModel().rows.map((row, index) => (
              <tr key={row.id} className="flex w-full">
                {row.getVisibleCells().map((cell) => (
                  <td
                    key={cell.id}
                    className={cn(
                      'flex items-center truncate px-3 py-2 lg:px-4 lg:py-3',
                      cell.column.id === '#' ? 'w-10' : 'flex-1',
                      {
                        ['justify-end']:
                          cell.column.id === 'Followers' ||
                          cell.column.id === 'PnL' ||
                          cell.column.id === 'ROI' ||
                          cell.column.id === 'Win Rate',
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
  )
}

export default FollowersTable
