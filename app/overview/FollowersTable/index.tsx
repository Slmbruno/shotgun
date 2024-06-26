'use client'

import React from 'react'
import { flexRender, useReactTable, getCoreRowModel } from '@tanstack/react-table'

import { cn } from '../../../utils'
import { Trade } from '../../../types'

const tradesSorting = ['open_block_time', 'size'] as const
export type TradesSortType = (typeof tradesSorting)[number]

const FollowersTable = () => {
  const table = useReactTable<Trade>({
    data: [],
    columns: [],
    getCoreRowModel: getCoreRowModel(),
    debugTable: true,
    manualPagination: true,
  })

  return (
    <div className="custom-scrollbar relative h-full overflow-auto rounded-xl border border-border-background text-loss-focus">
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
                    header.id === 'expander' ? 'w-12' : 'flex-1'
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

        <tbody className="relative grid h-full">
          {/* {!isLoading && data.length === 0 ? (
            <TableFallback colSpan={columnsData.length} />
          ) : ( */}
          <>
            {table.getRowModel().rows.map((row, index) => (
              <tr key={row.id} className="flex w-full">
                {row.getVisibleCells().map((cell) => (
                  <td
                    key={cell.id}
                    className={cn(
                      'flex items-center truncate px-4 py-3',
                      index > 0 && 'border-t border-border-background',
                      cell.column.id === 'expander' ? 'w-12' : 'flex-1'
                    )}
                  >
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </td>
                ))}
              </tr>
            ))}
          </>
          {/* )} */}
        </tbody>
      </table>
    </div>
  )
}

export default FollowersTable
