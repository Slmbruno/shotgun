'use client'

import { useState, useMemo } from 'react'
import { ChevronUp } from 'lucide-react'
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
    <div className="custom-scrollbar relative size-full overflow-auto">
      <table className="size-full border-collapse">
        <thead className="sticky top-0 z-20 border-b border-border-secondary text-xxs lg:text-sm">
          {table.getHeaderGroups().map((headerGroup) => (
            <tr key={headerGroup.id} className="flex">
              {headerGroup.headers.map((header) => (
                <th
                  key={header.id}
                  colSpan={header.colSpan}
                  className={cn(
                    'flex truncate px-3 py-1.5 font-normal text-text-secondary lg:px-4 lg:py-3 lg:leading-none',
                    header.id === 'Time' ? 'flex-[2.5]' : 'flex-1',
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

        <tbody className="text-xs lg:text-sm">
          {table.getRowModel().rows?.length ? (
            table.getRowModel().rows.map((row, index) => (
              <tr key={row.id} className="flex">
                {row.getVisibleCells().map((cell) => (
                  <td
                    key={cell.id}
                    className={cn(
                      'flex items-center truncate px-3 py-2 lg:px-4 lg:py-3',
                      cell.column.id === 'Time' ? 'flex-[2.5]' : 'flex-1',
                      {
                        ['justify-end']:
                          cell.column.id === 'Size Delta' ||
                          cell.column.id === 'Market Price' ||
                          cell.column.id === 'Collateral Delta',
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

export default TradeActionsTable
