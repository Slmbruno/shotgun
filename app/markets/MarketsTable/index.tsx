'use client'

import React, { Fragment, useEffect, useMemo, useState } from 'react'
import { Search } from 'lucide-react'
import { parseAsStringLiteral, useQueryState } from 'nuqs'
import { flexRender, useReactTable, getCoreRowModel, VisibilityState } from '@tanstack/react-table'

import { useGlobalStatsAggregatedQuery } from '../../../hooks/queries'

import {
  Table,
  TableRow,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  HeaderTableRow,
} from '../../../components/ui/Table'
import MarketsSheet from './MarketsSheet'
import FiltersDialog from './FiltersDialog'
import PerpsSwitch from '../../../components/PerpsSwitch'
import TableFallback from '../../../components/TableFallback'
import { Input, Skeleton, TabSwitch } from '../../../components/ui'

import { cn } from '../../../utils'
import { columns } from './columns'
import { useIsDesktop } from '../../../hooks'
import { mobileColumns } from './mobileColumns'
import { MarketGlobalStats } from '../../../types'
import { PROTOCOLS, ProtocolKeys } from '../../../constants/protocols'

const tabs = ['tokens', 'protocols'] as const

const MarketsTable = () => {
  const [inputValue, setInputValue] = useState('')
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [selectedTokens, setSelectedTokens] = useState<string[]>([])
  const [selectedProtocols, setSelectedProtocols] = useState<ProtocolKeys[]>([])
  const [selectedRow, setSelectedRow] = useState<MarketGlobalStats | null>(null)

  const isDesktop = useIsDesktop()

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
    const columnsToDisplay = isDesktop ? columns : mobileColumns

    return isLoading
      ? columnsToDisplay.map((col) => ({
          ...col,
          cell: () => <Skeleton className="h-[50px] w-full lg:h-10" />,
        }))
      : columnsToDisplay
  }, [isDesktop, isLoading])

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

  useEffect(() => {
    setColumnVisibility({ 'Avg. Funding Rate': activeTab === 'tokens' })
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
      <div className="flex justify-between gap-3 px-4 py-3 lg:px-0">
        <div className="flex w-full items-center justify-between gap-6 lg:justify-start">
          <PerpsSwitch />

          <TabSwitch
            role="market_type"
            size={isDesktop ? 'medium' : 'small'}
            activeTab={activeTab}
            onChange={setActiveTab}
            tabs={[
              { value: 'tokens', label: 'Tokens' },
              { value: 'protocols', label: 'Protocols' },
            ]}
          />

          {isDesktop && (
            <Input
              prefix={<Search size={16} className="stroke-text-secondary" />}
              value={inputValue}
              inputSize={isDesktop ? 'medium' : 'small'}
              className="w-[300px] bg-transparent"
              inputClassname="!placeholder:text-text-muted"
              placeholder={`Search for ${activeTab === 'tokens' ? 'token' : 'protocol'}`}
              onChange={(e) => setInputValue(e.target.value)}
            />
          )}
        </div>

        <FiltersDialog
          tokensState={[selectedTokens, setSelectedTokens]}
          protocolsState={[selectedProtocols, setSelectedProtocols]}
        />
      </div>

      <table>
        <TableHeader>
          {table.getHeaderGroups().map((headerGroup) => (
            <HeaderTableRow key={headerGroup.id}>
              {headerGroup.headers.map((header) => (
                <TableHead
                  key={header.id}
                  colSpan={header.colSpan}
                  className={cn('flex-1', {
                    ['justify-end']:
                      header.id === 'Long Volume' ||
                      header.id === 'Short Volume' ||
                      header.id === 'Open Interest' ||
                      header.id === 'Avg. Funding Rate',
                  })}
                >
                  {!header.isPlaceholder &&
                    flexRender(header.column.columnDef.header, header.getContext())}
                </TableHead>
              ))}
            </HeaderTableRow>
          ))}
        </TableHeader>
      </table>

      <Table>
        <TableBody>
          {table.getRowModel().rows?.length ? (
            table.getRowModel().rows.map((row) => (
              <TableRow key={row.id} onClick={() => handleRowClick(row.original)}>
                {row.getVisibleCells().map((cell) => (
                  <TableCell
                    key={cell.id}
                    className={cn('flex-1', {
                      ['justify-end']:
                        cell.column.id === 'Long Volume' ||
                        cell.column.id === 'Short Volume' ||
                        cell.column.id === 'Open Interest' ||
                        cell.column.id === 'Avg. Funding Rate',
                    })}
                  >
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </TableCell>
                ))}
              </TableRow>
            ))
          ) : (
            <TableFallback colSpan={columns.length} />
          )}
        </TableBody>
      </Table>

      {selectedRow && (
        <MarketsSheet
          data={selectedRow}
          isOpen={isDialogOpen}
          onClose={() => setIsDialogOpen(false)}
        />
      )}
    </>
  )
}

export default MarketsTable
