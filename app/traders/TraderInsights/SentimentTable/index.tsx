import React, { useEffect, useMemo, useState } from 'react'
import { flexRender, getCoreRowModel, useReactTable, VisibilityState } from '@tanstack/react-table'

import { Skeleton } from '../../../../components/ui'
import TableFallback from '../../../../components/TableFallback'

import { columns } from './columns'
import { cn } from '../../../../utils'
import { MarketGlobalStats } from '../../../../types'
import { Table, TableBody } from '../../../../components/ui/Table'
import { useIsDesktop } from '../../../../hooks'

type Props = {
  tableData?: MarketGlobalStats[]
  isLoading: boolean
}

const SentimentTable = ({ tableData, isLoading }: Props) => {
  const isDesktop = useIsDesktop()

  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>({
    Size: !isDesktop,
    Traders: isDesktop,
    Volume: isDesktop,
  })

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
    state: { columnVisibility },
    getCoreRowModel: getCoreRowModel(),
    onColumnVisibilityChange: setColumnVisibility,
    debugTable: true,
    manualPagination: true,
  })

  useEffect(
    () =>
      setColumnVisibility({
        Size: !isDesktop,
        Traders: isDesktop,
        Volume: isDesktop,
      }),
    [isDesktop]
  )

  return (
    <Table>
      <thead className="sticky top-0 z-10 border-b border-border-background bg-background text-xxs lg:text-sm">
        {table.getHeaderGroups().map((headerGroup) => (
          <tr key={headerGroup.id} className="flex border-y border-border-secondary">
            {headerGroup.headers.map((header) => (
              <th
                key={header.id}
                colSpan={header.colSpan}
                className={cn(
                  'flex flex-1 truncate px-3 py-1.5 font-normal text-text-secondary lg:px-4 lg:py-3 lg:leading-none',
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

      <TableBody>
        {table.getRowModel().rows?.length ? (
          table.getRowModel().rows.map((row) => (
            <tr key={row.id} className="flex w-full cursor-pointer even:bg-[#13141D]">
              {row.getVisibleCells().map((cell) => (
                <td
                  key={cell.id}
                  className={cn('flex flex-1 truncate px-3 py-2 lg:px-4 lg:py-3', {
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
      </TableBody>
    </Table>
  )
}

export default SentimentTable
