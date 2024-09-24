import { useMemo, useState } from 'react'
import { flexRender, getCoreRowModel, useReactTable, VisibilityState } from '@tanstack/react-table'

import { useIsDesktop } from '../../../../hooks'
import { useTradeQuery } from '../../../../hooks/queries'

import {
  Table,
  TableBody,
  TableHead,
  TableHeader,
  HeaderTableRow,
} from '../../../../components/ui/Table'
import { Skeleton } from '../../../../components/ui'
import TableFallback from '../../../../components/TableFallback'

import { columns } from './columns'
import { cn } from '../../../../utils'
import { Trade } from '../../../../types'

interface Props {
  tradeId: string
}

const TradeSecondaryTable = ({ tradeId }: Props) => {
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
                className={cn(header.id === 'Liquidation' ? 'flex-[2]' : 'flex-1', {
                  ['justify-end']: header.id === 'Fees' || header.id === 'Funding',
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
                  className={cn(
                    'flex items-center truncate px-3 py-2 lg:px-4 lg:py-3',
                    cell.column.id === 'Liquidation' ? 'flex-[2]' : 'flex-1',
                    {
                      ['justify-end']: cell.column.id === 'Fees' || cell.column.id === 'Funding',
                    }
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
      </TableBody>
    </Table>
  )
}

export default TradeSecondaryTable
