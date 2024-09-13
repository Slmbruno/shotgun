import { useMemo } from 'react'
import { flexRender, getCoreRowModel, useReactTable } from '@tanstack/react-table'

import { useTradeQuery } from '../../../../hooks/queries'

import { Skeleton } from '../../../../components/ui'
import TableFallback from '../../../../components/TableFallback'

import { columns } from './columns'
import { cn } from '../../../../utils'
import { Trade } from '../../../../types'

interface Props {
  tradeId: string
  unrealisedPnL: number | null
}

const TradeTable = ({ tradeId, unrealisedPnL }: Props) => {
  const { data: tableData, isLoading } = useTradeQuery(tradeId)

  const data = useMemo(
    () =>
      isLoading
        ? Array(1).fill({})
        : tableData
          ? [{ ...tableData, realised_pnl: unrealisedPnL }]
          : [],
    [isLoading, tableData, unrealisedPnL]
  )

  const columnsData = useMemo(
    () => (isLoading ? columns.map((col) => ({ ...col, cell: () => <Skeleton /> })) : columns),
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
    <div className="custom-scrollbar relative shrink-0 bg-[#1C2031]">
      <table className="size-full border-collapse">
        <thead className="border-b border-border-secondary text-xxs lg:text-sm">
          {table.getHeaderGroups().map((headerGroup) => (
            <tr key={headerGroup.id} className="flex">
              {headerGroup.headers.map((header) => (
                <th
                  key={header.id}
                  colSpan={header.colSpan}
                  className={cn(
                    'flex flex-1 truncate px-3 py-1.5 font-normal text-text-secondary lg:px-4 lg:py-3 lg:leading-none',
                    {
                      ['justify-end']: header.id === 'Unrealized PnL' || header.id === 'Paid Fees',
                      ['flex-[2]']: header.id === 'Size',
                    }
                  )}
                >
                  {header.isPlaceholder ? null : (
                    <>{flexRender(header.column.columnDef.header, header.getContext())}</>
                  )}
                </th>
              ))}
            </tr>
          ))}
        </thead>

        <tbody className="text-xs lg:text-sm">
          {table.getRowModel().rows?.length ? (
            table.getRowModel().rows.map((row) => (
              <tr key={row.id} className="flex">
                {row.getVisibleCells().map((cell) => (
                  <td
                    key={cell.id}
                    className={cn('flex flex-1 items-center truncate px-3 py-2 lg:px-4 lg:py-3', {
                      ['justify-end']:
                        cell.column.id === 'Unrealized PnL' || cell.column.id === 'Paid Fees',
                      ['flex-[2]']: cell.column.id === 'Size',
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
  )
}

export default TradeTable
