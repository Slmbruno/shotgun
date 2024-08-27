'use client'

import React, { useMemo } from 'react'
import { parseAsStringEnum, parseAsStringLiteral, useQueryState } from 'nuqs'
import { flexRender, getCoreRowModel, useReactTable } from '@tanstack/react-table'

import { useTraderTradesQuery } from '../../../hooks/queries'

import { Skeleton, TabButton } from '../../../components/ui'
import TableFallback from '../../../components/TableFallback'

import { cn } from '../../../utils'
import { columns } from './columns'
import { Trade } from '../../../types'
import { useSettingsStore } from '../../../stores'
import { envEnabledProtocols } from '../../../constants/markets'

const tabs = ['Open', 'Closed'] as const

const MyOrdersTable = () => {
  const [protocol] = useQueryState('protocol', parseAsStringEnum(envEnabledProtocols))

  const wallet = useSettingsStore((s) => s.wallet)

  const { data: tableData, isLoading } = useTraderTradesQuery(wallet?.address || '', protocol)

  const [activeTab, setActiveTab] = useQueryState(
    'orders',
    parseAsStringLiteral(tabs).withDefault('Open')
  )

  const { openingPositions, closedPositions } = useMemo(() => {
    const openingPositions: Trade[] = []
    const closedPositions: Trade[] = []

    tableData?.filter((e) =>
      e.status === 'OPEN' ? openingPositions.push(e) : closedPositions.push(e)
    )

    if (openingPositions.length === 0 && closedPositions.length > 0) {
      setActiveTab('Closed')
    }

    return { openingPositions, closedPositions }
  }, [setActiveTab, tableData])

  const data = useMemo<Trade[]>(() => {
    const activeTabData = activeTab === 'Open' ? openingPositions : closedPositions

    return isLoading ? Array(8).fill({}) : activeTabData
  }, [closedPositions, isLoading, openingPositions, activeTab])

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
    <div className="flex h-full flex-col">
      <div className="flex gap-2 border-b border-border-background p-3">
        {tabs.map((tab) => (
          <TabButton key={tab} active={activeTab === tab} onClick={() => setActiveTab(tab)}>
            {tab}
          </TabButton>
        ))}
      </div>

      <div className="custom-scrollbar relative h-full overflow-auto">
        <table className="size-full border-collapse">
          <tbody>
            {table.getRowModel().rows?.length ? (
              table.getRowModel().rows.map((row, idx) => (
                <tr
                  key={row.id}
                  className={cn('flex w-full cursor-pointer items-center hover:bg-hover', {
                    'border-t border-border-background': idx > 0,
                  })}
                >
                  {row.getVisibleCells().map((cell) => (
                    <td
                      key={cell.id}
                      className={cn(
                        'flex truncate px-4 py-3 text-sm',
                        cell.column.id === 'Time' ? 'w-10' : 'flex-1'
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
          </tbody>
        </table>
      </div>
    </div>
  )
}

export default MyOrdersTable
