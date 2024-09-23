'use client'

import React, { useEffect, useMemo, useState } from 'react'
import { parseAsStringLiteral, useQueryState } from 'nuqs'
import { VisibilityState, flexRender, getCoreRowModel, useReactTable } from '@tanstack/react-table'

import { useTraderTradesQuery } from '../../../../hooks/queries'

import TradeDetailsSheet from '../../../orders/TradeDetailsSheet'
import TableFallback from '../../../../components/TableFallback'
import { Skeleton, TabSwitch } from '../../../../components/ui'

import { columns } from './columns'
import { cn } from '../../../../utils'
import { Trade, TradeStatus } from '../../../../types'
import { ProtocolKeys } from '../../../../constants/protocols'
import { Table, TableBody, TableHead, TableHeader } from '../../../../components/ui/Table'
import { useIsDesktop } from '../../../../hooks'

interface Props {
  address: string
  protocol: ProtocolKeys | null
}

const TraderOrdersTable = ({ address, protocol }: Props) => {
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [selectedTrade, setSelectedTrade] = useState<Trade | null>(null)

  const [activeTab, setActiveTab] = useQueryState(
    'orders',
    parseAsStringLiteral(Object.values(TradeStatus)).withDefault(TradeStatus.OPEN)
  )

  const isDekstop = useIsDesktop()

  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>({
    Time: isDekstop,
    Protocol: isDekstop,
    Leverage: isDekstop,
    'Paid Fees': isDekstop,
    PnL: activeTab !== TradeStatus.OPEN,
    'Unr. PnL': activeTab === TradeStatus.OPEN,
    'Liq. Price': activeTab === TradeStatus.OPEN,
  })

  const { data: tableData, isLoading } = useTraderTradesQuery(address, protocol)

  const isDesktop = useIsDesktop()

  const { openingPositions, closedPositions } = useMemo(() => {
    const openingPositions: Trade[] = []
    const closedPositions: Trade[] = []

    tableData?.filter((e) =>
      e.status === 'OPEN' ? openingPositions.push(e) : closedPositions.push(e)
    )

    if (openingPositions.length === 0 && closedPositions.length > 0) {
      setActiveTab(TradeStatus.CLOSE)
    }

    return { openingPositions, closedPositions }
  }, [setActiveTab, tableData])

  const data = useMemo<Trade[]>(() => {
    const activeTabData = activeTab === TradeStatus.OPEN ? openingPositions : closedPositions

    return isLoading ? Array(10).fill({}) : activeTabData
  }, [closedPositions, isLoading, openingPositions, activeTab])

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

  useEffect(() => {
    setColumnVisibility({
      Time: isDekstop,
      Protocol: isDekstop,
      Leverage: isDekstop,
      'Paid Fees': isDekstop,
      PnL: activeTab !== TradeStatus.OPEN,
      'Unr. PnL': activeTab === TradeStatus.OPEN,
      'Liq. Price': activeTab === TradeStatus.OPEN,
    })
  }, [activeTab, isDekstop])

  const handleRowClick = (e: React.MouseEvent<HTMLTableRowElement, MouseEvent>, trade: Trade) => {
    e.stopPropagation()

    if (isLoading) return

    setSelectedTrade(trade)
    setIsDialogOpen(true)
  }

  return (
    <div className="mb-8">
      <div className="flex items-center justify-between px-3 py-2 lg:flex-col lg:items-start lg:py-4">
        <h2 className="text-base font-semibold">Orders</h2>

        <TabSwitch
          role="orders"
          size={isDesktop ? 'medium' : 'small'}
          activeTab={activeTab}
          onChange={setActiveTab}
          className="w-fit"
          tabs={[
            { value: TradeStatus.OPEN, label: 'Open' },
            { value: TradeStatus.CLOSE, label: 'Closed' },
          ]}
        />
      </div>

      <Table className="h-[354px]">
        <TableHeader>
          {table.getHeaderGroups().map((headerGroup) => (
            <tr key={headerGroup.id} className="flex border-y border-border-secondary">
              {headerGroup.headers.map((header) => (
                <TableHead
                  key={header.id}
                  colSpan={header.colSpan}
                  className={cn('flex-1', {
                    ['justify-end']:
                      header.id === 'size' ||
                      header.id === 'Leverage' ||
                      header.id === 'Unr. PnL' ||
                      header.id === 'Paid Fees' ||
                      header.id === 'Liq. Price',
                  })}
                >
                  {header.isPlaceholder ? null : (
                    <>{flexRender(header.column.columnDef.header, header.getContext())}</>
                  )}
                </TableHead>
              ))}
            </tr>
          ))}
        </TableHeader>

        <TableBody>
          {table.getRowModel().rows?.length ? (
            table.getRowModel().rows.map((row) => (
              <tr
                key={row.id}
                onClick={(e) => handleRowClick(e, row.original)}
                className="flex w-full cursor-pointer items-center even:bg-[#13141D]"
              >
                {row.getVisibleCells().map((cell) => (
                  <td
                    key={cell.id}
                    className={cn('flex flex-1 truncate px-3 py-2 lg:px-4 lg:py-3', {
                      ['justify-end']:
                        cell.column.id === 'size' ||
                        cell.column.id === 'Leverage' ||
                        cell.column.id === 'Unr. PnL' ||
                        cell.column.id === 'Paid Fees' ||
                        cell.column.id === 'Liq. Price',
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

      {selectedTrade && (
        <TradeDetailsSheet
          trade={selectedTrade}
          isOpen={isDialogOpen}
          onClose={() => setIsDialogOpen(false)}
        />
      )}
    </div>
  )
}

export default TraderOrdersTable
