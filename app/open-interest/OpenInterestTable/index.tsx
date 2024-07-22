'use client'

import React, { useMemo } from 'react'
import { parseAsInteger, useQueryStates } from 'nuqs'
import { flexRender, useReactTable, getCoreRowModel } from '@tanstack/react-table'

import { Skeleton } from '../../../components/ui'
import TableFooter from '../../../components/TableFooter'
import TableFallback from '../../../components/TableFallback'

import { cn } from '../../../utils'
import { columns } from './columns'
import { TableData, mockData } from './data'

const tradesSorting = ['open_block_time', 'size'] as const
export type TradesSortType = (typeof tradesSorting)[number]

const tableData = mockData
const isLoading = false

const OpenInterestTable = () => {
  const [{ page, pageSize }, setParams] = useQueryStates({
    page: parseAsInteger.withDefault(0),
    pageSize: parseAsInteger.withDefault(20),
  })

  // const { data: openInterestData, isLoading } = useOpenInterestQuery()

  const data = useMemo(() => (isLoading ? Array(10).fill({}) : mockData.data || []), [])

  const columnsData = useMemo(
    () =>
      isLoading
        ? columns.map((col) => ({ ...col, cell: () => <Skeleton className="h-5 w-full" /> }))
        : columns,
    []
  )

  const table = useReactTable<TableData>({
    data,
    columns: columnsData,
    getCoreRowModel: getCoreRowModel(),
    debugTable: true,
    manualPagination: true,
  })

  return (
    <>
      <div className="custom-scrollbar relative overflow-auto rounded-t-[10px] border border-border-background">
        <table className="size-full border-collapse">
          <thead className="border-b border-border-background">
            {table.getHeaderGroups().map((headerGroup) => (
              <tr key={headerGroup.id} className="flex">
                {headerGroup.headers.map((header) => (
                  <th
                    key={header.id}
                    colSpan={header.colSpan}
                    className={cn(
                      'flex flex-1 truncate px-4 py-3 font-normal leading-none text-text-secondary',
                      {
                        ['justify-end']:
                          header.id === 'Users Registered' ||
                          header.id === 'Total Orders' ||
                          header.id === 'Total Volume' ||
                          header.id === 'Total Earnings',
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

          <tbody>
            {table.getRowModel().rows?.length ? (
              table.getRowModel().rows.map((row, index) => (
                <tr key={row.id} className="flex w-full">
                  {row.getVisibleCells().map((cell) => (
                    <td
                      key={cell.id}
                      className={cn('flex flex-1 items-center truncate', {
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
        showTotal={false}
      />
    </>
  )
}

export default OpenInterestTable
