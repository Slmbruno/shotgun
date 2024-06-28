'use client'

import React, { useMemo } from 'react'
import { flexRender, getCoreRowModel, useReactTable } from '@tanstack/react-table'

import { Skeleton } from '../../../../components/ui'
import TableFallback from '../../../../components/TableFallback'

import { columns } from './columns'
import { cn } from '../../../../utils'
import { Trade } from '../../../../types'

type Props = {
  tableData?: Trade[]
  isLoading: boolean
}

const TraderInsightsTable = ({ tableData, isLoading }: Props) => {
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

  const table = useReactTable<Trade>({
    data,
    columns: columnsData,
    getCoreRowModel: getCoreRowModel(),
    debugTable: true,
    manualPagination: true,
  })

  return (
    <div className="custom-scrollbar relative h-full overflow-auto">
      <table className="h-full w-full border-collapse">
        <tbody>
          {table.getRowModel().rows?.length ? (
            table.getRowModel().rows.map((row, index) => (
              <tr key={row.id} className="flex w-full items-center">
                {row.getVisibleCells().map((cell) => (
                  <td
                    key={cell.id}
                    className={cn('flex flex-1 truncate px-4 py-3 text-sm', {
                      'border-t border-border-background': index > 0,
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

export default TraderInsightsTable
