'use client'

import { useState, useMemo } from 'react'
import { ChevronUp } from 'lucide-react'
import { VisibilityState, flexRender, getCoreRowModel, useReactTable } from '@tanstack/react-table'

import { useTradeQuery } from '../../../../hooks/queries'

import {
  Table,
  TableBody,
  TableHead,
  TableHeader,
  HeaderTableRow,
  TableRow,
} from '../../../../components/ui/Table'
import { Skeleton } from '../../../../components/ui'
import TableFallback from '../../../../components/TableFallback'

import { columns } from './columns'
import { cn } from '../../../../utils'
import { TradeAction } from '../../../../types'

interface Props {
  tradeId: string
}

const TradeActionsTable = ({ tradeId }: Props) => {
  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>({})

  const { data: tableData, isLoading } = useTradeQuery(tradeId)

  const data = useMemo(
    () => (isLoading ? Array(3).fill({}) : tableData?.actions || []),
    [isLoading, tableData?.actions]
  )

  const columnsData = useMemo(
    () => (isLoading ? columns.map((col) => ({ ...col, cell: () => <Skeleton /> })) : columns),
    [isLoading]
  )

  const table = useReactTable<TradeAction>({
    data,
    columns: columnsData,
    state: { columnVisibility },
    onColumnVisibilityChange: setColumnVisibility,
    getCoreRowModel: getCoreRowModel(),
    debugTable: true,
    manualPagination: true,
  })

  return (
    <Table>
      <TableHeader className="!bg-transparent">
        {table.getHeaderGroups().map((headerGroup) => (
          <HeaderTableRow key={headerGroup.id}>
            {headerGroup.headers.map((header) => (
              <TableHead
                key={header.id}
                colSpan={header.colSpan}
                className={cn(header.id === 'Time' ? 'flex-[4]' : 'flex-[2]', {
                  ['justify-end']:
                    header.id === 'Action' ||
                    header.id === 'Size Delta' ||
                    header.id === 'Market Price' ||
                    header.id === 'Collateral Delta',
                })}
              >
                {!header.isPlaceholder && (
                  <div className="flex items-center gap-1 truncate">
                    {flexRender(header.column.columnDef.header, header.getContext())}
                    {header.id === 'Time' && <ChevronUp size={12} />}
                  </div>
                )}
              </TableHead>
            ))}
          </HeaderTableRow>
        ))}
      </TableHeader>

      <TableBody>
        {table.getRowModel().rows?.length ? (
          table.getRowModel().rows.map((row) => (
            <TableRow key={row.id} className="odd:bg-[#222330]">
              {row.getVisibleCells().map((cell) => (
                <td
                  key={cell.id}
                  className={cn(
                    'flex items-center truncate p-2 lg:px-4 lg:py-3',
                    cell.column.id === 'Time' ? 'flex-[4]' : 'flex-[2]',
                    {
                      ['justify-end']:
                        cell.column.id === 'Action' ||
                        cell.column.id === 'Size Delta' ||
                        cell.column.id === 'Market Price' ||
                        cell.column.id === 'Collateral Delta',
                    }
                  )}
                >
                  {flexRender(cell.column.columnDef.cell, cell.getContext())}
                </td>
              ))}
            </TableRow>
          ))
        ) : (
          <TableFallback colSpan={columnsData.length} />
        )}
      </TableBody>
    </Table>
  )
}

export default TradeActionsTable
