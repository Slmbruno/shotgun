'use client'

import React, { Fragment, useEffect, useMemo, useState } from 'react'
import { Search } from 'lucide-react'
import { parseAsStringLiteral, useQueryState } from 'nuqs'
import { flexRender, useReactTable, getCoreRowModel, VisibilityState } from '@tanstack/react-table'

import { useGlobalStatsAggregatedQuery } from '../../../hooks/queries'

import MarketsSheet from './MarketsSheet'
import FiltersDialog from './FiltersDialog'
import TableFallback from '../../../components/TableFallback'
import { Input, Skeleton, TabSwitch } from '../../../components/ui'

import { cn } from '../../../utils'
import { columns } from './columns'
import { MarketGlobalStats } from '../../../types'
import { PROTOCOLS, ProtocolKeys } from '../../../constants/protocols'

const tabs = ['tokens', 'protocols'] as const

const MarketsTable = () => {
  const [inputValue, setInputValue] = useState('')
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [selectedTokens, setSelectedTokens] = useState<string[]>([])
  const [selectedProtocols, setSelectedProtocols] = useState<ProtocolKeys[]>([])
  const [selectedRow, setSelectedRow] = useState<MarketGlobalStats | null>(null)

  const [activeTab, setActiveTab] = useQueryState(
    'marketsTab',
    parseAsStringLiteral(tabs).withDefault('tokens')
  )
  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>({
    'Avg. Funding Rate': activeTab === 'tokens',
  })

  const { data, isLoading } = useGlobalStatsAggregatedQuery({
    tokens: selectedTokens,
    protocols: selectedProtocols,
    aggregateBy: activeTab === 'tokens' ? 'TOKEN' : 'PROTOCOL',
  })

  const columnsData = useMemo(() => {
    return isLoading
      ? columns.map((col) => ({ ...col, cell: () => <Skeleton className="h-12 w-full" /> }))
      : columns
  }, [isLoading])

  const tableData = useMemo<MarketGlobalStats[]>(() => {
    if (isLoading) {
      return Array(20).fill({})
    }

    if (!data) {
      return []
    }

    if (!inputValue) {
      // TODO: is this necessary?
      return data
    }

    const filteredData = data?.filter((entry) => {
      if (entry.aggregate_by === 'TOKEN') {
        return entry.token.denom.toLowerCase().includes(inputValue.toLowerCase())
      }

      if (entry.aggregate_by === 'PROTOCOL') {
        return PROTOCOLS[entry.protocol].name.toLowerCase().includes(inputValue.toLowerCase())
      }
    })

    return filteredData
  }, [inputValue, isLoading, data])

  console.log(tableData)
  useEffect(() => {
    if (activeTab === 'tokens') {
      setColumnVisibility({ 'Avg. Funding Rate': true })
    } else {
      setColumnVisibility({ 'Avg. Funding Rate': false })
    }
  }, [activeTab])

  const table = useReactTable<MarketGlobalStats>({
    data: tableData,
    columns: columnsData,
    state: { columnVisibility },
    getCoreRowModel: getCoreRowModel(),
    onColumnVisibilityChange: setColumnVisibility,
    debugTable: true,
    manualPagination: true,
  })

  const handleRowClick = (data: MarketGlobalStats) => {
    if (isLoading) return

    setSelectedRow(data)
    setIsDialogOpen(true)
  }

  return (
    <>
      <div className="flex justify-between px-4 py-[10px]">
        <div className="flex items-center gap-6">
          <TabSwitch
            activeTab={activeTab}
            tabs={[
              { value: 'Perps', label: 'Perps' },
              { value: 'Spot', label: 'Spot' },
            ]}
            role="perps"
            onChange={() => {}}
          />

          <TabSwitch
            role="market_type"
            activeTab={activeTab}
            onChange={setActiveTab}
            tabs={[
              { value: 'tokens', label: 'Tokens' },
              { value: 'protocols', label: 'Protocols' },
            ]}
          />

          <Input
            prefix={<Search size={16} className="stroke-text-secondary" />}
            value={inputValue}
            className="w-[300px] bg-transparent"
            inputClassname="!placeholder:text-text-muted"
            placeholder={`Search for ${activeTab === 'tokens' ? 'token' : 'protocol'}`}
            onChange={(e) => setInputValue(e.target.value)}
          />
        </div>

        <FiltersDialog
          tokensState={[selectedTokens, setSelectedTokens]}
          protocolsState={[selectedProtocols, setSelectedProtocols]}
        />
      </div>

      <div className="custom-scrollbar relative h-full overflow-auto">
        <table className="size-full border-collapse">
          <thead className="sticky top-0 bg-background text-xxs lg:text-sm">
            {table.getHeaderGroups().map((headerGroup) => (
              <tr key={headerGroup.id} className="flex border-y border-border-secondary">
                {headerGroup.headers.map((header) => (
                  <th
                    key={header.id}
                    colSpan={header.colSpan}
                    className={cn(
                      'flex flex-1 items-center truncate bg-background px-3 py-1.5 font-normal text-text-secondary lg:px-4 lg:py-3 lg:leading-none',
                      {
                        ['justify-end']:
                          header.id === 'Open Interest' ||
                          header.id === 'Long Volume' ||
                          header.id === 'Avg. Funding Rate' ||
                          header.id === 'Short Volume',
                      }
                    )}
                  >
                    {!header.isPlaceholder &&
                      flexRender(header.column.columnDef.header, header.getContext())}
                  </th>
                ))}
              </tr>
            ))}
          </thead>

          <tbody className="text-xs lg:text-sm">
            {table.getRowModel().rows?.length ? (
              table.getRowModel().rows.map((row, index) => (
                <Fragment key={row.id}>
                  <tr
                    onClick={() => handleRowClick(row.original)}
                    className={cn('flex w-full cursor-pointer hover:bg-hover', {
                      'bg-[#171822]': index % 2 === 0,
                    })}
                  >
                    {row.getVisibleCells().map((cell) => (
                      <td
                        key={cell.id}
                        className={cn(
                          'flex flex-1 items-center px-3 py-2 text-sm lg:px-4 lg:py-3',
                          {
                            ['justify-end']:
                              cell.column.id === 'Open Interest' ||
                              cell.column.id === 'Long Volume' ||
                              cell.column.id === 'Avg. Funding Rate' ||
                              cell.column.id === 'Short Volume',
                          }
                        )}
                      >
                        {flexRender(cell.column.columnDef.cell, cell.getContext())}
                      </td>
                    ))}
                  </tr>
                </Fragment>
              ))
            ) : (
              <TableFallback colSpan={columns.length} />
            )}
          </tbody>
        </table>

        {selectedRow && (
          <MarketsSheet
            data={selectedRow}
            isOpen={isDialogOpen}
            onClose={() => setIsDialogOpen(false)}
          />
        )}
      </div>
    </>
  )
}

export default MarketsTable
