'use client'

import React, { useMemo, useState } from 'react'
import { flexRender, useReactTable, getCoreRowModel } from '@tanstack/react-table'
import { parseAsBoolean, parseAsInteger, parseAsStringLiteral, useQueryStates } from 'nuqs'

import { useTradesQuery } from '../../../hooks/queries'

import { Skeleton } from '../../../components/ui'
import TableFooter from '../../../components/TableFooter'
import TableFallback from '../../../components/TableFallback'

import { cn } from '../../../utils'
import { columns } from './columns'
import { SortDir, Trade } from '../../../types'

const tradesSorting = ['open_block_time', 'size'] as const
export type TradesSortType = (typeof tradesSorting)[number]

const GlobalReferralsTable = () => {
  const [selectedTokens] = useState([])
  const [selectedProtocols] = useState([])

  const [{ isOpen, page, pageSize, sortBy, sortDir }, setParams] = useQueryStates({
    isOpen: parseAsBoolean.withDefault(true),
    page: parseAsInteger.withDefault(0),
    pageSize: parseAsInteger.withDefault(20),
    sortBy: parseAsStringLiteral(tradesSorting).withDefault('open_block_time'),
    sortDir: parseAsStringLiteral(Object.values(SortDir)).withDefault(SortDir.DESC),
  })

  const { data: tableData, isLoading } = useTradesQuery(
    selectedTokens,
    selectedProtocols,
    isOpen,
    sortBy,
    sortDir,
    pageSize,
    pageSize * page
  )

  const data = useMemo(
    () => (isLoading ? Array(10).fill({}) : tableData?.response || []),
    [isLoading, tableData]
  )

  const columnsData = useMemo(
    () =>
      isLoading
        ? columns.map((col) => ({ ...col, cell: () => <Skeleton className="h-5 w-full" /> }))
        : columns,
    [isLoading]
  )

  const table = useReactTable<Trade>({
    data,
    columns: columnsData,
    getCoreRowModel: getCoreRowModel(),
    debugTable: true,
    manualPagination: true,
  })

  return (
    <>
      <div className="custom-scrollbar relative rounded-t-[10px] border border-border-background">
        <table className="h-full w-full border-collapse">
          <thead className="sticky top-0 z-10 grid border-b border-border-background">
            {table.getHeaderGroups().map((headerGroup) => (
              <tr key={headerGroup.id} className="flex w-full">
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
            {!isLoading && data.length === 0 ? (
              <TableFallback colSpan={columnsData.length} />
            ) : (
              <>
                {table.getRowModel().rows.map((row, index) => (
                  <tr key={row.id} className="flex w-full cursor-pointer hover:bg-hover">
                    {row.getVisibleCells().map((cell) => (
                      <td
                        key={cell.id}
                        className={cn(
                          'flex flex-1 items-center truncate px-4 py-3',
                          index > 0 && 'border-t border-border-background',
                          {
                            ['justify-end']:
                              cell.column.id === 'Users Registered' ||
                              cell.column.id === 'Total Orders' ||
                              cell.column.id === 'Total Volume' ||
                              cell.column.id === 'Total Earnings',
                          }
                        )}
                      >
                        {flexRender(cell.column.columnDef.cell, cell.getContext())}
                      </td>
                    ))}
                  </tr>
                ))}
              </>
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

export default GlobalReferralsTable
