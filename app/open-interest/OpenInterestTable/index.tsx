'use client'

import React, { useMemo } from 'react'
import {
  flexRender,
  useReactTable,
  getCoreRowModel,
  createColumnHelper,
} from '@tanstack/react-table'
import { Star } from 'lucide-react'
import { parseAsArrayOf, parseAsInteger, parseAsStringEnum, useQueryStates } from 'nuqs'

import { useOIQuery } from '../hooks'

import OICell from './OICell'
import { Image, Skeleton } from '../../../components/ui'
import TableFooter from '../../../components/TableFooter'
import TableFallback from '../../../components/TableFallback'

import { cn } from '../../../utils'
import { OIEntry } from '../types'
import { ExchangeType } from '../../../types'
import { envEnabledProtocols, MarketKeys, MARKETS } from '../../../constants/markets'

const columnHelper = createColumnHelper<OIEntry>()

const tradesSorting = ['open_block_time', 'size'] as const
export type TradesSortType = (typeof tradesSorting)[number]
const PAGE_SIZE = 10

const OpenInterestTable = () => {
  const [{ page, protocols, primaryTab, secondaryTab }, setParams] = useQueryStates({
    page: parseAsInteger.withDefault(0),
    primaryTab: parseAsStringEnum(Object.values(ExchangeType)).withDefault(ExchangeType.BOTH),
    secondaryTab: parseAsStringEnum(Object.values(ExchangeType)).withDefault(ExchangeType.BOTH),
    protocols: parseAsArrayOf(parseAsStringEnum(Object.values(MarketKeys))).withDefault(
      envEnabledProtocols
    ),
  })

  const { data: tableData, isLoading } = useOIQuery({
    exchange: primaryTab,
    protocols,
    side: 'BOTH',
    offset: PAGE_SIZE * page,
    limit: PAGE_SIZE,
  })

  const data = useMemo(
    () => (isLoading ? Array(10).fill({}) : tableData?.data || []),
    [tableData, isLoading]
  )

  const columns = useMemo(
    () => [
      columnHelper.display({
        header: 'Token',
        cell: ({ row }) => (
          <div className="flex items-center gap-2 px-4 py-3">
            <Star className="mr-1 stroke-loss-focus" size={16} />
            <Image
              alt=""
              src={row.original.token.image || ''}
              className="size-4 rounded-full border border-border"
            />
            <p>{row.original.token.denom}</p>
          </div>
        ),
      }),
      ...protocols.map((key) =>
        columnHelper.display({
          id: MARKETS[key].name,
          header: () => (
            <div className="flex w-full items-center gap-2">
              <Image
                alt=""
                src={MARKETS[key].image}
                className="size-4 rounded-full border border-border"
              />
              <p>{MARKETS[key].name}</p>
            </div>
          ),
          cell: ({ row }) => <OICell data={row.original} market={MARKETS[key].key} />,
        })
      ),
    ],
    [protocols]
  )

  const columnsData = useMemo(
    () =>
      isLoading
        ? columns.map((col) => ({
            ...col,
            cell: () => (
              <div className="flex size-full px-4 py-3">
                <Skeleton className="h-9 w-full" />
              </div>
            ),
          }))
        : columns,
    [isLoading, columns]
  )

  const table = useReactTable<OIEntry>({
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
                        ['justify-end']: header.id !== 'Token',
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
        pageSize={PAGE_SIZE}
        isLoading={isLoading}
        total={tableData?.total}
        hasData={Boolean(tableData)}
        setParams={setParams}
        showTotal={false}
        showPageSize={false}
      />
    </>
  )
}

export default OpenInterestTable
