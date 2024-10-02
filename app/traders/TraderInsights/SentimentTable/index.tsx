import React, { useEffect, useMemo, useState } from 'react'
import { flexRender, getCoreRowModel, useReactTable, VisibilityState } from '@tanstack/react-table'

import { Skeleton } from '../../../../components/ui'
import TableFallback from '../../../../components/TableFallback'

import { columns } from './columns'
import { cn } from '../../../../utils'
import { MarketGlobalStats } from '../../../../types'
import {
  HeaderTableRow,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '../../../../components/ui/Table'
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
    <>
      <table>
        <TableHeader>
          {table.getHeaderGroups().map((headerGroup) => (
            <HeaderTableRow key={headerGroup.id}>
              {headerGroup.headers.map((header) => (
                <TableHead
                  key={header.id}
                  colSpan={header.colSpan}
                  className={cn('flex-1', {
                    ['justify-end']: header.id === 'Traders' || header.id === 'Volume',
                  })}
                >
                  {header.isPlaceholder ? null : (
                    <>{flexRender(header.column.columnDef.header, header.getContext())}</>
                  )}
                </TableHead>
              ))}
            </HeaderTableRow>
          ))}
        </TableHeader>
      </table>

      <Table>
        <TableBody>
          {table.getRowModel().rows?.length ? (
            table.getRowModel().rows.map((row) => (
              <TableRow key={row.id}>
                {row.getVisibleCells().map((cell) => (
                  <TableCell
                    key={cell.id}
                    className={cn('flex-1', {
                      ['justify-end']: cell.column.id === 'Traders' || cell.column.id === 'Volume',
                    })}
                  >
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </TableCell>
                ))}
              </TableRow>
            ))
          ) : (
            <TableFallback colSpan={columnsData.length} />
          )}
        </TableBody>
      </Table>
    </>
  )
}

export default SentimentTable
