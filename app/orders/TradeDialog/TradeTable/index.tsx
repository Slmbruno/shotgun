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
    <div className="custom-scrollbar relative shrink-0 overflow-x-scroll border-b border-border-secondary">
      <table className="size-full border-collapse">
        <thead className="bg-[#1E2034]">
          {table.getHeaderGroups().map((headerGroup) => (
            <tr key={headerGroup.id} className="flex">
              {headerGroup.headers.map((header) => (
                <th
                  key={header.id}
                  colSpan={header.colSpan}
                  className={cn('flex flex-1 truncate px-3 py-2 font-normal text-text-secondary', {
                    ['text-end']: header.id === 'PnL' || header.id === 'Fees',
                    ['text-start']:
                      header.id === 'Size' ||
                      header.id === 'Entry' ||
                      header.id === 'Time' ||
                      header.id === 'State',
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
          {table.getRowModel().rows?.length ? (
            table.getRowModel().rows.map((row) => (
              <tr key={row.id} className="flex">
                {row.getVisibleCells().map((cell) => (
                  <td key={cell.id} className="flex flex-1 items-center truncate px-3 py-4">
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
