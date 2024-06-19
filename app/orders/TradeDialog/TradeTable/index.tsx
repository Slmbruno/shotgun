import { useMemo } from 'react'
import Skeleton from 'react-loading-skeleton'
import { flexRender, getCoreRowModel, useReactTable } from '@tanstack/react-table'

import { useTradeQuery } from '../../../../hooks/queries'

import TableFallback from '../../../../components/TableFallback'

import { columns } from './columns'
import { cn } from '../../../../utils'
import { Trade } from '../../../../types'

interface Props {
  tradeId: string
}

const TradeTable = ({ tradeId }: Props) => {
  const { data: tableData, isLoading } = useTradeQuery(tradeId)

  const data = useMemo(
    () => (isLoading ? Array(1).fill({}) : tableData ? [tableData] : []),
    [isLoading, tableData]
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
    <div className="relative border-b border-border-secondary">
      <table className="w-full border-collapse">
        <thead className="bg-[#1E2034]">
          {table.getHeaderGroups().map((headerGroup) => (
            <tr key={headerGroup.id}>
              {headerGroup.headers.map((header) => (
                <th
                  key={header.id}
                  colSpan={header.colSpan}
                  className={cn('truncate px-3 py-2 font-normal text-text-secondary', {
                    ['text-end']: header.id === 'PnL' || header.id === 'Paid Fees',
                    ['text-start']:
                      header.id === 'Size' ||
                      header.id === 'Entry' ||
                      header.id === 'Open Time' ||
                      header.id === 'Status',
                  })}
                >
                  {header.isPlaceholder ? null : (
                    <>{flexRender(header.column.columnDef.header, header.getContext())}</>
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
              {table.getRowModel().rows.map((row) => (
                <tr key={row.id}>
                  {row.getVisibleCells().map((cell) => (
                    <td key={cell.id} className="truncate px-3 py-4">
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
  )
}

export default TradeTable
