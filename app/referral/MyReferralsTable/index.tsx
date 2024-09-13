'use client'

import React, { useMemo } from 'react'
import { parseAsInteger, parseAsStringLiteral, useQueryStates } from 'nuqs'
import { flexRender, useReactTable, getCoreRowModel } from '@tanstack/react-table'

import useUserLeaderboardQuery, { UserReferralStats } from '../hooks/useUserLeaderboardQuery'

import { Skeleton } from '../../../components/ui'
import TableFooter from '../../../components/TableFooter'
import TableFallback from '../../../components/TableFallback'

import { cn } from '../../../utils'
import { columns } from './columns'
import { SortDir } from '../../../types'

const sorting = ['total_orders', 'total_points', 'total_users', 'total_volume'] as const

const MyReferralsTable = () => {
  const [{ page, pageSize, sortBy, sortDir }, setParams] = useQueryStates({
    page: parseAsInteger.withDefault(0),
    pageSize: parseAsInteger.withDefault(20),
    sortBy: parseAsStringLiteral(sorting).withDefault('total_orders'),
    sortDir: parseAsStringLiteral(Object.values(SortDir)).withDefault(SortDir.DESC),
  })

  const { data: tableData, isLoading } = useUserLeaderboardQuery(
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

  const table = useReactTable<UserReferralStats>({
    data,
    columns: columnsData,
    getCoreRowModel: getCoreRowModel(),
    debugTable: true,
    manualPagination: true,
  })

  return (
    <>
      <div className="custom-scrollbar overflow-auto rounded-t-[10px] border border-border-background">
        <table className="relative size-full border-collapse">
          <thead className="sticky top-0 z-10 border-b border-border-background text-xxs lg:text-sm">
            {table.getHeaderGroups().map((headerGroup) => (
              <tr key={headerGroup.id} className="flex">
                {headerGroup.headers.map((header) => (
                  <th
                    key={header.id}
                    colSpan={header.colSpan}
                    className={cn(
                      'flex flex-1 truncate px-3 py-1.5 font-normal text-text-secondary lg:px-4 lg:py-3 lg:leading-none',
                      {
                        ['justify-end']:
                          header.id === 'Users Registered' ||
                          header.id === 'Total Users' ||
                          header.id === 'Total Orders' ||
                          header.id === 'Total Volume' ||
                          header.id === 'Total Points',
                      }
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
              table.getRowModel().rows.map((row, index) => (
                <tr key={row.id} className="flex cursor-pointer hover:bg-hover">
                  {row.getVisibleCells().map((cell) => (
                    <td
                      key={cell.id}
                      className={cn('flex flex-1 items-center truncate px-3 py-2 lg:px-4 lg:py-3', {
                        ['justify-end']:
                          cell.column.id === 'Users Registered' ||
                          cell.column.id === 'Total Users' ||
                          cell.column.id === 'Total Orders' ||
                          cell.column.id === 'Total Volume' ||
                          cell.column.id === 'Total Points',
                        'border-t border-border-background': index > 0,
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

export default MyReferralsTable
