import { useMemo, useState } from 'react'
import { flexRender, getCoreRowModel, useReactTable, VisibilityState } from '@tanstack/react-table'

import { useTradeQuery } from '../../../../hooks/queries'

import { Skeleton } from '../../../../components/ui'
import TableFallback from '../../../../components/TableFallback'

import { columns } from './columns'
import { cn } from '../../../../utils'
import { Trade } from '../../../../types'
import {
  HeaderTableRow,
  Table,
  TableBody,
  TableHead,
  TableHeader,
} from '../../../../components/ui/Table'
import { useIsDesktop } from '../../../../hooks'

interface Props {
  tradeId: string
}

const TradeTable = ({ tradeId }: Props) => {
  const { data: tableData, isLoading } = useTradeQuery(tradeId)

  const isDesktop = useIsDesktop()

  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>({
    Trader: !isDesktop,
    'Paid Fees': isDesktop,
    'Unr. PnL': isDesktop,
  })

  const data = useMemo(
    () => (isLoading ? Array(1).fill({}) : tableData ? [{ ...tableData }] : []),
    [isLoading, tableData]
  )

  const columnsData = useMemo(
    () => (isLoading ? columns.map((col) => ({ ...col, cell: () => <Skeleton /> })) : columns),
    [isLoading]
  )

  const table = useReactTable<Trade>({
    data,
    columns: columnsData,
    state: { columnVisibility },
    getCoreRowModel: getCoreRowModel(),
    onColumnVisibilityChange: setColumnVisibility,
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
                className={cn(header.id === 'Size' ? 'flex-1 lg:flex-[2]' : 'flex-1', {
                  ['justify-end']:
                    header.id === 'Size' ||
                    header.id === 'Entry' ||
                    header.id === 'Unr. PnL' ||
                    header.id === 'Paid Fees',
                })}
              >
                {!header.isPlaceholder &&
                  flexRender(header.column.columnDef.header, header.getContext())}
              </TableHead>
            ))}
          </HeaderTableRow>
        ))}
      </TableHeader>

      <TableBody>
        {table.getRowModel().rows?.length ? (
          table.getRowModel().rows.map((row) => (
            <tr key={row.id} className="flex">
              {row.getVisibleCells().map((cell) => (
                <td
                  key={cell.id}
                  className={cn('flex flex-1 items-center truncate px-3 py-2 lg:px-4 lg:py-3', {
                    ['justify-end']:
                      cell.column.id === 'Size' ||
                      cell.column.id === 'Entry' ||
                      cell.column.id === 'Unr. PnL' ||
                      cell.column.id === 'Paid Fees',
                    ['flex-1 lg:flex-[2]']: cell.column.id === 'Size',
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
      </TableBody>
    </Table>
  )
}

export default TradeTable
