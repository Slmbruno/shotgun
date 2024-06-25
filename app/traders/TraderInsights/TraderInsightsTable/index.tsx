'use client'

import React, { useMemo } from 'react'
import Skeleton from 'react-loading-skeleton'
import { flexRender, getCoreRowModel, useReactTable } from '@tanstack/react-table'

import TableFallback from '../../../../components/TableFallback'

import { columns } from './columns'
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
        ? columns.map((col) => ({ ...col, cell: () => <Skeleton width={120} /> }))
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
      <table className="grid border-collapse">
        <tbody className="relative grid h-full">
          {!isLoading && data.length === 0 ? (
            <TableFallback colSpan={columnsData.length} />
          ) : (
            table.getRowModel().rows.map((row) => (
              <tr
                key={row.id}
                className="flex w-full items-center border-b border-border-background"
              >
                {row.getVisibleCells().map((cell) => (
                  <td key={cell.id} className="flex flex-1 truncate px-4 py-3 text-sm">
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
