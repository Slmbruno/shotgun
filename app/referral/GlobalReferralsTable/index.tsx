'use client'

import React, { useEffect, useMemo, useState } from 'react'
import { flexRender, useReactTable, getCoreRowModel, VisibilityState } from '@tanstack/react-table'
import { parseAsInteger, parseAsStringLiteral, useQueryStates } from 'nuqs'

import useGlobalLeaderboardQuery from '../hooks/useGlobalLeaderboardQuery'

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
import TableFooter from '../../../components/TableFooter'
import TableFallback from '../../../components/TableFallback'

import { cn } from '../../../utils'
import { columns } from './columns'
import { useSettingsStore } from '../../../stores'
import { ReferralStats, SortDir } from '../../../types'
import { useIsDesktop } from '../../../hooks'

const sorting = ['total_orders', 'total_points', 'total_users', 'total_volume'] as const
export type ReferralsSorting = (typeof sorting)[number]

const GlobalReferralsTable = () => {
  const wallet = useSettingsStore((s) => s.wallet)
  const isDesktop = useIsDesktop()

  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>({
    Tier: isDesktop,
    Orders: isDesktop,
    'Total Orders': isDesktop,
  })
  const [{ page, pageSize, sortBy, sortDir }, setParams] = useQueryStates({
    page: parseAsInteger.withDefault(0),
    pageSize: parseAsInteger.withDefault(20),
    sortBy: parseAsStringLiteral(sorting).withDefault('total_orders'),
    sortDir: parseAsStringLiteral(Object.values(SortDir)).withDefault(SortDir.DESC),
  })

  const { data: tableData, isLoading } = useGlobalLeaderboardQuery(
    sortBy,
    sortDir,
    pageSize * page,
    pageSize
  )

  const data = useMemo(
    () => (isLoading ? Array(20).fill({}) : tableData?.response || []),
    [isLoading, tableData]
  )

  const columnsData = useMemo(
    () =>
      isLoading
        ? columns.map((col) => ({ ...col, cell: () => <Skeleton className="h-5 w-full" /> }))
        : columns,
    [isLoading]
  )

  const table = useReactTable<ReferralStats>({
    data,
    columns: columnsData,
    state: { columnVisibility },
    getCoreRowModel: getCoreRowModel(),
    onColumnVisibilityChange: setColumnVisibility,
    debugTable: true,
    manualPagination: true,
  })

  useEffect(() => {
    setColumnVisibility({
      Tier: isDesktop,
      Orders: isDesktop,
      'Total Orders': isDesktop,
    })
  }, [isDesktop])

  return (
    <>
      <Table>
        <TableHeader>
          {table.getHeaderGroups().map((headerGroup) => (
            <HeaderTableRow key={headerGroup.id}>
              {headerGroup.headers.map((header) => (
                <TableHead
                  key={header.id}
                  colSpan={header.colSpan}
                  className={cn(
                    {
                      ['justify-end']:
                        header.id === '#' ||
                        header.id === 'Volume' ||
                        header.id === 'Total Orders' ||
                        header.id === 'Users Registered' ||
                        header.column.id === 'Earnings',
                    },
                    header.id === '#' ? 'w-8' : 'flex-1'
                  )}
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
                className={cn({
                  ['bg-gradient-to-r from-[rgba(217,251,205,0.05)] to-[rgba(23,26,43,0.05)]']:
                    row.original.wallet_address === wallet?.address,
                })}
              >
                {row.getVisibleCells().map((cell) => (
                  <TableCell
                    key={cell.id}
                    className={cn(
                      {
                        ['justify-end']:
                          cell.column.id === '#' ||
                          cell.column.id === 'Total Orders' ||
                          cell.column.id === 'Volume' ||
                          cell.column.id === 'Users Registered' ||
                          cell.column.id === 'Earnings',
                      },
                      cell.column.id === '#' ? 'w-8' : 'flex-1'
                    )}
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

      <TableFooter
        page={page}
        pageSize={pageSize}
        isLoading={isLoading}
        total={tableData?.total}
        hasData={Boolean(tableData)}
        setParams={setParams}
      />
    </>
  )
}

export default GlobalReferralsTable
