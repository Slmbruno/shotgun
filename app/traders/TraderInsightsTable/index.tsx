import React, { useMemo } from 'react'
import Skeleton from 'react-loading-skeleton'
import { flexRender, getCoreRowModel, useReactTable } from '@tanstack/react-table'

import TableFallback from '../TableFallback'

import { cn } from '../../../utils'
import { columns } from './columns'
import { Trade } from '../../../types'

type Props = {
  tableData?: Trade[]
  isLoading: boolean
}

const TraderInsightsTable = ({ tableData, isLoading }: Props) => {
  console.log(tableData)

  const data = useMemo(
    () => (isLoading ? Array(10).fill({}) : tableData || []),
    [isLoading, tableData]
  )

  const columnsData = useMemo(
    () => (isLoading ? columns.map((col) => ({ ...col, cell: () => <Skeleton /> })) : columns),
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
    <div className="custom-scrollbar relative h-full overflow-auto rounded-[10px] border border-border-background">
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
            table.getRowModel().rows.map((row) => (
              <tr
                key={row.id}
                className="flex w-full cursor-pointer items-center border-b border-border-background hover:bg-hover"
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
          )}
        </tbody>
      </table>
    </div>
  )
}

export default TraderInsightsTable
