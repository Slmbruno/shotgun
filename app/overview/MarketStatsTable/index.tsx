'use client'

import React, { useMemo } from 'react'
import { flexRender, useReactTable, getCoreRowModel } from '@tanstack/react-table'

import { useGlobalStatsAggregatedQuery } from '../../../hooks/queries'

import { Skeleton } from '../../../components/ui'
import TableFallback from '../../../components/TableFallback'

import { cn } from '../../../utils'
import { columns } from './columns'
import { MarketGlobalStats } from '../../../types'
import { ProtocolKeys } from '../../../constants/protocols'
import { TableBody } from '../../../components/ui/Table'

type Props = {
  protocol: ProtocolKeys | null
}

const MarketStatsTable = ({ protocol }: Props) => {
  const { data: tableData, isLoading } = useGlobalStatsAggregatedQuery({
    tokens: [],
    protocols: protocol ? [] : [],
    aggregateBy: 'TOKEN',
  })

  const columnsData = useMemo(
    () =>
      isLoading
        ? columns.map((col) => ({ ...col, cell: () => <Skeleton className="h-10 w-full" /> }))
        : columns,
    [isLoading]
  )

  const data = useMemo(() => {
    if (isLoading) return Array(5).fill({})

    return (tableData || [])
      .sort((a, b) => {
        const openInterestA = a.long_total_volume + a.short_total_volume
        const openInterestB = b.long_total_volume + b.short_total_volume

        return openInterestB - openInterestA
      })
      .slice(0, 5)
  }, [isLoading, tableData])

  const table = useReactTable<MarketGlobalStats>({
    data,
    columns: columnsData,
    getCoreRowModel: getCoreRowModel(),
    debugTable: true,
    manualPagination: true,
  })

  return (
    <div className="custom-scrollbar relative size-full overflow-auto rounded-xl border border-border-background">
      <div className="overflow-hidden">
        <table className="size-full border-collapse">
          <thead className="sticky top-0 z-20 border-b border-border-background text-xxs lg:text-sm">
            {table.getHeaderGroups().map(({ headers, id }) => (
              <tr key={id} className="flex w-full">
                {headers.map((header) => (
                  <th
                    key={header.id}
                    colSpan={header.colSpan}
                    className={cn(
                      'flex flex-1 items-center truncate bg-background px-3 py-1.5 font-normal text-text-secondary lg:px-4 lg:py-3 lg:leading-none',
                      {
                        ['justify-end']:
                          header.id === 'OI' ||
                          header.id === 'Funding' ||
                          header.id === 'Sentiment',
                      }
                    )}
                  >
                    {!header.isPlaceholder &&
                      flexRender(header.column.columnDef.header, header.getContext())}
                  </th>
                ))}
              </tr>
            ))}
          </thead>
        </table>
      </div>

      <div className="max-h-full overflow-auto">
        <table className="min-w-full">
          <TableBody>
            {table.getRowModel().rows?.length ? (
              table.getRowModel().rows.map((row, index) => (
                <tr key={row.id} className="flex w-full">
                  {row.getVisibleCells().map((cell) => (
                    <td
                      key={cell.id}
                      className={cn('flex flex-1 items-center truncate px-3 py-2 lg:px-4 lg:py-3', {
                        ['justify-end']:
                          cell.column.id === 'OI' ||
                          cell.column.id === 'Funding' ||
                          cell.column.id === 'Sentiment',
                        ['border-t border-border-background']: index > 0,
                      })}
                    >
                      {flexRender(cell.column.columnDef.cell, cell.getContext())}
                    </td>
                  ))}
                </tr>
              ))
            ) : (
              <TableFallback colSpan={columns.length} />
            )}
          </TableBody>
        </table>
      </div>
    </div>
  )
}

export default MarketStatsTable
