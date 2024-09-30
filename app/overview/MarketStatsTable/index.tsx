'use client'

import React, { useMemo, useState } from 'react'
import { flexRender, useReactTable, getCoreRowModel } from '@tanstack/react-table'

import { useGlobalStatsAggregatedQuery } from '../../../hooks/queries'

import {
  Table,
  TableRow,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  HeaderTableRow,
} from '../../../components/ui/Table'
import { Skeleton } from '../../../components/ui'
import TableFallback from '../../../components/TableFallback'
import MarketsSheet from '../../markets/MarketsTable/MarketsSheet'

import { cn } from '../../../utils'
import { columns } from './columns'
import { MarketGlobalStats } from '../../../types'
import { ProtocolKeys } from '../../../constants/protocols'

type Props = {
  protocol: ProtocolKeys | null
}

const MarketStatsTable = ({ protocol }: Props) => {
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [selectedRow, setSelectedRow] = useState<MarketGlobalStats | null>(null)

  const { data: tableData, isLoading } = useGlobalStatsAggregatedQuery({
    tokens: [],
    protocols: protocol ? [protocol] : [],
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

  const handleRowClick = (data: MarketGlobalStats) => {
    if (isLoading) return

    setSelectedRow(data)
    setIsDialogOpen(true)
  }

  return (
    <>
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
              <TableRow key={row.id} onClick={() => handleRowClick(row.original)}>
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

      {selectedRow && (
        <MarketsSheet
          data={selectedRow}
          isOpen={isDialogOpen}
          onClose={() => setIsDialogOpen(false)}
        />
      )}
    </>
  )
}

export default MarketStatsTable
