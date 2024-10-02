'use client'

import React, { useMemo } from 'react'
import { useRouter } from 'next/navigation'
import { flexRender, useReactTable, getCoreRowModel } from '@tanstack/react-table'

import { useTradersQuery } from '../../../hooks/queries'

import {
  Table,
  TableBody,
  TableHead,
  TableHeader,
  HeaderTableRow,
  TableRow,
  TableCell,
} from '../../../components/ui/Table'
import { Skeleton } from '../../../components/ui'
import TableFallback from '../../../components/TableFallback'

import { cn } from '../../../utils'
import { columns } from './columns'
import { SortDir, Tier, TraderStats } from '../../../types'
import { ProtocolKeys } from '../../../constants/protocols'

const PAGE_SIZE = 5

type Props = {
  protocol: ProtocolKeys | null
}

const FollowersTable = ({ protocol }: Props) => {
  const router = useRouter()

  const { data: tableData, isLoading } = useTradersQuery(
    Tier.ALL_TIME,
    'number_followers',
    SortDir.DESC,
    0,
    PAGE_SIZE,
    protocol ? [protocol] : [],
    [],
    []
  )

  const data = useMemo(
    () => (isLoading ? Array(PAGE_SIZE).fill({}) : tableData?.response || []),
    [isLoading, tableData]
  )

  const columnsData = useMemo(
    () =>
      isLoading
        ? columns.map((col) => ({
            ...col,
            cell: () => <Skeleton className="h-[30px] w-full lg:h-6" />,
          }))
        : columns,
    [isLoading]
  )

  const table = useReactTable<TraderStats>({
    data,
    columns: columnsData,
    getCoreRowModel: getCoreRowModel(),
    debugTable: true,
    manualPagination: true,
  })

  return (
    <Table>
      <TableHeader>
        {table.getHeaderGroups().map((headerGroup) => (
          <HeaderTableRow key={headerGroup.id}>
            {headerGroup.headers.map((header) => (
              <TableHead
                key={header.id}
                colSpan={header.colSpan}
                className={cn(header.id === '#' ? 'w-8' : 'flex-1', {
                  'justify-end': header.id !== 'Trader',
                })}
              >
                {!header.isPlaceholder && (
                  <div
                    className={cn(
                      'flex items-center gap-1 truncate',
                      header.column.getCanSort()
                        ? 'cursor-pointer select-none hover:text-text'
                        : 'pointer-events-none'
                    )}
                  >
                    {flexRender(header.column.columnDef.header, header.getContext())}
                  </div>
                )}
              </TableHead>
            ))}
          </HeaderTableRow>
        ))}
      </TableHeader>

      <TableBody>
        {table.getRowModel().rows?.length ? (
          table.getRowModel().rows.map((row) => (
            <TableRow
              key={row.id}
              onClick={() =>
                !isLoading &&
                router.push(
                  `/traders/${row.original.wallet_address}${row.original.protocol ? `?protocol=${row.original.protocol}` : ''}`
                )
              }
            >
              {row.getVisibleCells().map((cell) => (
                <TableCell
                  key={cell.id}
                  className={cn(cell.column.id === '#' ? 'w-8' : 'flex-1', {
                    'justify-end': cell.column.id !== 'Trader',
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
  )
}

export default FollowersTable
