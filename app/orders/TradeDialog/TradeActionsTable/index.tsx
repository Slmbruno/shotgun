'use client'

import { useState, useMemo } from 'react'
import { ChevronUp } from 'react-feather'
import { VisibilityState, flexRender, getCoreRowModel, useReactTable } from '@tanstack/react-table'

import { useTradeQuery } from '../../../../hooks/queries'

import { Skeleton } from '../../../../components/ui'
import TableFallback from '../../../../components/TableFallback'

import { columns } from './columns'
import { cn } from '../../../../utils'
import { TradeAction } from '../../../../types'

interface Props {
  tradeId: string
}

const TradeActionsTable = ({ tradeId }: Props) => {
  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>({})

  const { data: tableData, isLoading } = useTradeQuery(tradeId)

  const data = useMemo(
    () => (isLoading ? Array(3).fill({}) : tableData?.actions || []),
    [isLoading, tableData?.actions]
  )

  const columnsData = useMemo(
    () => (isLoading ? columns.map((col) => ({ ...col, cell: () => <Skeleton /> })) : columns),
    [isLoading]
  )

  const table = useReactTable<TradeAction>({
    data,
    columns: columnsData,
    state: { columnVisibility },
    onColumnVisibilityChange: setColumnVisibility,
    getCoreRowModel: getCoreRowModel(),
    debugTable: true,
    manualPagination: true,
  })

  return (
    // <div className="flex h-full max-h-full min-h-0 flex-col overflow-auto">
    <div className="custom-scrollbar relative w-full overflow-auto">
      <table className="grid border-collapse">
        <thead className="sticky top-0 z-20 grid bg-[#1E2034]">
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
                        header.id === 'Size Delta' ||
                        header.id === 'Market Price' ||
                        header.id === 'Collateral Delta',
                    }
                  )}
                >
                  {!header.isPlaceholder && (
                    <div className="flex items-center gap-1 truncate">
                      {flexRender(header.column.columnDef.header, header.getContext())}
                      {header.id === 'Time' && <ChevronUp size={12} />}
                    </div>
                  )}
                </th>
              ))}
            </tr>
          ))}
        </thead>

        <tbody className="grid">
          {table.getRowModel().rows?.length ? (
            table.getRowModel().rows.map((row, index) => (
              <tr key={row.id} className="flex items-center">
                {row.getVisibleCells().map((cell) => (
                  <td
                    key={cell.id}
                    className={cn('flex flex-1 items-center truncate px-4 py-3', {
                      ['justify-end']:
                        cell.column.id === 'Size Delta' ||
                        cell.column.id === 'Market Price' ||
                        cell.column.id === 'Collateral Delta',
                      ['border-t border-border-background']: index > 0,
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

export default TradeActionsTable
