import React, { useMemo } from 'react'
import { flexRender, getCoreRowModel, useReactTable } from '@tanstack/react-table'

import { Skeleton } from '../../../../components/ui'
import TableFallback from '../../../../components/TableFallback'

import { columns } from './columns'
import { cn } from '../../../../utils'
import { MarketGlobalStats } from '../../../../types'

type Props = {
  tableData?: MarketGlobalStats[]
  isLoading: boolean
}

const SentimentTable = ({ tableData, isLoading }: Props) => {
  const data = useMemo(
    () => (isLoading ? Array(10).fill({}) : tableData || []),
    [isLoading, tableData]
  )

  const columnsData = useMemo(
    () =>
      isLoading
        ? columns.map((col) => ({ ...col, cell: () => <Skeleton className="h-4 w-full" /> }))
        : columns,
    [isLoading]
  )

  const table = useReactTable<MarketGlobalStats>({
    data,
    columns: columnsData,
    getCoreRowModel: getCoreRowModel(),
    debugTable: true,
    manualPagination: true,
  })

  return (
    <div className="custom-scrollbar relative h-full overflow-auto">
      <table className="h-full w-full border-collapse">
        <thead className="sticky top-0 z-10 grid border-b border-border-background bg-background">
          {table.getHeaderGroups().map((headerGroup) => (
            <tr key={headerGroup.id} className="flex w-full">
              {headerGroup.headers.map((header) => (
                <th
                  key={header.id}
                  colSpan={header.colSpan}
                  className={cn(
                    'flex flex-1 truncate px-4 py-3 font-normal leading-none text-text-secondary',
                    { ['justify-end']: header.id === 'Traders' || header.id === 'Volume' }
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
              <tr key={row.id} className="flex w-full items-center">
                {row.getVisibleCells().map((cell) => (
                  <td
                    key={cell.id}
                    className={cn('flex flex-1 truncate px-4 py-3 text-sm', {
                      ['border-t border-border-background']: index > 0,
                      ['justify-end']: cell.column.id === 'Traders' || cell.column.id === 'Volume',
                    })}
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

export default SentimentTable
