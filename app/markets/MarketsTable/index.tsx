'use client'

import React, { Fragment, useEffect, useMemo, useState } from 'react'
import { Search } from 'react-feather'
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
import { MARKETS, MarketKeys } from '../../../constants/markets'

const tabs = ['tokens', 'protocols'] as const

const MarketsTable = () => {
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [selectedRow, setSelectedRow] = useState<MarketGlobalStats | null>(null)

  const [inputValue, setInputValue] = useState('')
  const [selectedTokens, setSelectedTokens] = useState<string[]>([])
  const [selectedProtocols, setSelectedProtocols] = useState<MarketKeys[]>([])

  const [activeTab, setActiveTab] = useQueryState(
    'marketsTab',
    parseAsStringLiteral(tabs).withDefault('tokens')
  )

  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>({
    'Avg. Funding Rate': activeTab === 'tokens',
  })

  const { data, isLoading } = useGlobalStatsAggregatedQuery(
    activeTab === 'tokens' ? 'TOKEN' : 'PROTOCOL',
    selectedTokens,
    selectedProtocols
  )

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
        return entry.pair.denom.toLowerCase().includes(inputValue.toLowerCase())
      }

      if (entry.aggregate_by === 'PROTOCOL') {
        return MARKETS[entry.protocol].name.toLowerCase().includes(inputValue.toLowerCase())
      }
    })

    return filteredData
  }, [inputValue, isLoading, data])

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

      <div className="custom-scrollbar relative h-full overflow-auto border border-border-background">
        <table className="size-full border-collapse">
          <thead className="sticky top-0 z-20 border-b border-border-background">
            {table.getHeaderGroups().map(({ headers, id }) => (
              <tr key={id} className="flex w-full">
                {headers.map((header) => (
                  <th
                    key={header.id}
                    colSpan={header.colSpan}
                    className={cn(
                      'flex flex-1 items-center truncate bg-background px-4 py-3 text-sm font-normal leading-none text-text-secondary',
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

          <tbody>
            {table.getRowModel().rows?.length ? (
              table.getRowModel().rows.map((row, index) => (
                <Fragment key={row.id}>
                  <tr
                    onClick={() => handleRowClick(row.original)}
                    className="flex w-full cursor-pointer hover:bg-hover"
                  >
                    {row.getVisibleCells().map((cell) => (
                      <td
                        key={cell.id}
                        className={cn('flex flex-1 items-center px-4 py-3 text-sm', {
                          ['justify-end']:
                            cell.column.id === 'Open Interest' ||
                            cell.column.id === 'Long Volume' ||
                            cell.column.id === 'Avg. Funding Rate' ||
                            cell.column.id === 'Short Volume',
                          ['border-t border-border-background']: index > 0,
                        })}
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
