'use client'

import React, { useMemo } from 'react'
import { flexRender, useReactTable, getCoreRowModel } from '@tanstack/react-table'
import { parseAsInteger, parseAsStringLiteral, useQueryStates } from 'nuqs'

import useGlobalLeaderboardQuery from '../hooks/useGlobalLeaderboardQuery'

import { Skeleton } from '../../../components/ui'
import TableFooter from '../../../components/TableFooter'
import TableFallback from '../../../components/TableFallback'

import { cn } from '../../../utils'
import { columns } from './columns'
import { SortDir } from '../../../types'
import { ReferralStats } from '../hooks/useReferralStatsQuery'
import { useSettingsStore } from '../../../stores'
import { Table } from '../../../components/ui/Table'

const sorting = ['total_orders', 'total_points', 'total_users', 'total_volume'] as const
export type ReferralsSorting = (typeof sorting)[number]

const GlobalReferralsTable = () => {
  const wallet = useSettingsStore((s) => s.wallet)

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
    getCoreRowModel: getCoreRowModel(),
    debugTable: true,
    manualPagination: true,
  })

  return (
    <>
      <Table>
        <thead className="sticky top-0 z-10 border-b border-border-background text-xxs lg:text-sm">
          {table.getHeaderGroups().map((headerGroup) => (
            <tr key={headerGroup.id} className="flex">
              {headerGroup.headers.map((header) => (
                <th
                  key={header.id}
                  colSpan={header.colSpan}
                  className={cn(
                    'flex truncate px-3 py-1.5 font-normal text-text-secondary lg:px-4 lg:py-3 lg:leading-none',
                    {
                      ['justify-end']:
                        header.id === '#' ||
                        header.id === 'Total Orders' ||
                        header.id === 'Total Volume' ||
                        header.id === 'Total Earnings' ||
                        header.id === 'Users Registered' ||
                        header.column.id === 'Total Earnings / Points',
                    },
                    header.id === '#' ? 'w-8 !pr-0' : 'flex-1'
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
                </th>
              ))}
            </tr>
          ))}
        </thead>

        <tbody className="text-xs lg:text-sm">
          {table.getRowModel().rows?.length ? (
            table.getRowModel().rows.map((row) => (
              <tr
                key={row.id}
                className={cn('flex cursor-pointer odd:bg-[#171822] hover:bg-hover', {
                  ['bg-gradient-to-r from-[rgba(217,251,205,0.05)] to-[rgba(23,26,43,0.05)]']:
                    row.original.wallet_address === wallet?.address,
                })}
              >
                {row.getVisibleCells().map((cell) => (
                  <td
                    key={cell.id}
                    className={cn(
                      'flex items-center truncate px-3 py-2 lg:px-4 lg:py-3',
                      {
                        ['justify-end']:
                          cell.column.id === '#' ||
                          cell.column.id === 'Total Orders' ||
                          cell.column.id === 'Total Volume' ||
                          cell.column.id === 'Users Registered' ||
                          cell.column.id === 'Total Earnings / Points',
                      },
                      cell.column.id === '#' ? 'w-8 !pr-0' : 'flex-1'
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
