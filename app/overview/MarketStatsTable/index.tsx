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
import {
  HeaderTableRow,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '../../../components/ui/Table'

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
    <Table>
      <TableHeader>
        {table.getHeaderGroups().map(({ headers, id }) => (
          <HeaderTableRow key={id}>
            {headers.map((header) => (
              <TableHead
                key={header.id}
                colSpan={header.colSpan}
                className={cn('flex-1', {
                  ['justify-end']:
                    header.id === 'OI' || header.id === 'Funding' || header.id === 'Sentiment',
                })}
              >
                {!header.isPlaceholder &&
                  flexRender(header.column.columnDef.header, header.getContext())}
              </TableHead>
            ))}
          </HeaderTableRow>
        ))}
      </TableHeader>

      <TableBody>
        {table.getRowModel().rows?.length ? (
          table.getRowModel().rows.map((row) => (
            <TableRow key={row.id}>
              {row.getVisibleCells().map((cell) => (
                <TableCell
                  key={cell.id}
                  className={cn('flex-1', {
                    ['justify-end']:
                      cell.column.id === 'OI' ||
                      cell.column.id === 'Funding' ||
                      cell.column.id === 'Sentiment',
                  })}
                >
                  {flexRender(cell.column.columnDef.cell, cell.getContext())}
                </TableCell>
              ))}
            </TableRow>
          ))
        ) : (
          <TableFallback colSpan={columns.length} />
        )}
      </TableBody>
    </Table>
  )
}

export default MarketStatsTable
