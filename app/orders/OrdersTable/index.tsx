'use client'

import { useEffect, useMemo, useState } from 'react'
import { parseAsBoolean, parseAsInteger, parseAsStringLiteral, useQueryStates } from 'nuqs'
import { flexRender, useReactTable, getCoreRowModel, VisibilityState } from '@tanstack/react-table'

import { useTradesQuery } from '../../../hooks/queries'

import TradeDetailsSheet from '../TradeDetailsSheet'
import TableFooter from '../../../components/TableFooter'
import { Skeleton, TabSwitch } from '../../../components/ui'
import TableFallback from '../../../components/TableFallback'
import FiltersDialog from '../../markets/MarketsTable/FiltersDialog'

import { cn } from '../../../utils'
import { columns } from './columns'
import { SortDir, Trade } from '../../../types'
import { envEnabledProtocols, ProtocolKeys } from '../../../constants/protocols'
import { useIsDesktop } from '../../../hooks'
import { Table, TableBody, TableCell, TableHead, TableHeader } from '../../../components/ui/Table'

const tradesSorting = ['open_block_time', 'size'] as const
export type TradesSortType = (typeof tradesSorting)[number]

interface Props {
  tokens?: string[]
  protocols?: ProtocolKeys[]
  withFilters?: boolean
}

const OrdersTable = ({ withFilters = true, protocols = [], tokens = [] }: Props) => {
  const [activeTab, setActiveTab] = useState<'Perps' | 'Spot'>('Perps')
  const [selectedTokens, setSelectedTokens] = useState<string[]>(tokens)
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [selectedTrade, setSelectedTrade] = useState<Trade | null>(null)
  const [selectedProtocols, setSelectedProtocols] = useState<ProtocolKeys[]>(protocols)

  const isDesktop = useIsDesktop()

  const [{ isOpen, page, pageSize, sortBy, sortDir }, setParams] = useQueryStates({
    isOpen: parseAsBoolean.withDefault(true),
    page: parseAsInteger.withDefault(0),
    pageSize: parseAsInteger.withDefault(20),
    sortBy: parseAsStringLiteral(tradesSorting).withDefault(
      withFilters ? 'open_block_time' : 'size'
    ),
    sortDir: parseAsStringLiteral(Object.values(SortDir)).withDefault(SortDir.DESC),
  })

  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>({
    PnL: !isOpen,
    'Liq. Price': isOpen && isDesktop,
    Protocol: withFilters,
    Leverage: isDesktop,
    'Paid Fees': isDesktop,
  })

  const { data: tableData, isLoading } = useTradesQuery(
    selectedTokens,
    selectedProtocols.length === 0 ? envEnabledProtocols : selectedProtocols,
    isOpen,
    sortBy,
    sortDir,
    pageSize,
    pageSize * page
  )

  const data = useMemo(
    () => (isLoading ? Array(pageSize).fill({}) : tableData?.response || []),
    [isLoading, pageSize, tableData]
  )

  const columnsData = useMemo(
    () =>
      isLoading
        ? columns.map((col) => ({ ...col, cell: () => <Skeleton className="flex h-8 flex-1" /> }))
        : columns,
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
    setColumnVisibility((prev) => ({
      ...prev,
      PnL: !isOpen,
      'Liq. Price': isOpen && isDesktop,
      Protocol: withFilters,
      Leverage: isDesktop,
      'Paid Fees': isDesktop,
    }))
  }, [isDesktop, isOpen, withFilters])

  const handleRowClick = (e: React.MouseEvent<HTMLTableRowElement, MouseEvent>, trade: Trade) => {
    e.stopPropagation()

    if (isLoading) return

    setSelectedTrade(trade)
    setIsDialogOpen(true)
  }

  return (
    <>
      {withFilters && (
        <div className="flex justify-between gap-3 px-4 py-3 lg:px-0">
          <div className="flex w-full items-center justify-between gap-6 lg:justify-start">
            <TabSwitch
              activeTab={activeTab}
              tabs={[
                { value: 'Perps', label: 'Perps' },
                { value: 'Spot', label: 'Spot' },
              ]}
              role="perps"
              size={isDesktop ? 'medium' : 'small'}
              onChange={setActiveTab}
            />

            <TabSwitch
              role="trades_status"
              activeTab={String(isOpen)}
              onChange={(val) => setParams({ isOpen: val === 'true' })}
              tabs={[
                { value: 'true', label: 'Open' },
                { value: 'false', label: 'Closed' },
              ]}
              size={isDesktop ? 'medium' : 'small'}
            />
          </div>

          <FiltersDialog
            tokensState={[selectedTokens, setSelectedTokens]}
            protocolsState={[selectedProtocols, setSelectedProtocols]}
          />
        </div>
      )}

      <Table>
        <TableHeader className="bg-[#1C1D28]">
          {table.getHeaderGroups().map((headerGroup) => (
            <tr key={headerGroup.id} className="flex border-y border-border-secondary">
              {headerGroup.headers.map((header) => (
                <TableHead
                  key={header.id}
                  colSpan={header.colSpan}
                  className={cn(
                    '!p-1.5',
                    header.id === 'open_block_time' ? 'w-8 !pr-0' : 'flex-1',
                    {
                      ['justify-end']:
                        header.id === 'size' ||
                        header.id === 'Leverage' ||
                        header.id === 'Unr. PnL' ||
                        header.id === 'Paid Fees' ||
                        header.id === 'Liq. Price' ||
                        header.id === 'open_block_time',
                      ['bg-background']: withFilters,
                    }
                  )}
                >
                  {!header.isPlaceholder && (
                    <div
                      onClick={() => {
                        setParams({
                          sortBy: header.id as TradesSortType,
                          sortDir:
                            sortBy === header.id
                              ? sortDir === SortDir.ASC
                                ? SortDir.DESC
                                : sortDir === SortDir.DESC
                                  ? SortDir.ASC
                                  : SortDir.DESC
                              : SortDir.DESC,
                        })
                      }}
                      className={cn(
                        'flex items-center gap-1 truncate',
                        header.column.getCanSort()
                          ? 'cursor-pointer select-none hover:text-text'
                          : 'pointer-events-none'
                      )}
                    >
                      {flexRender(header.column.columnDef.header, header.getContext())}
                    </div>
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
                className="flex w-full cursor-pointer even:bg-[#13141D]"
              >
                {row.getVisibleCells().map((cell) => (
                  <TableCell
                    key={cell.id}
                    className={cn(
                      '!p-1.5',
                      {
                        ['justify-end']:
                          cell.column.id === 'size' ||
                          cell.column.id === 'Leverage' ||
                          cell.column.id === 'Unr. PnL' ||
                          cell.column.id === 'Paid Fees' ||
                          cell.column.id === 'Liq. Price' ||
                          cell.column.id === 'open_block_time',
                      },
                      cell.column.id === 'open_block_time' ? 'w-8 !pr-0' : 'flex-1'
                    )}
                  >
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </TableCell>
                ))}
              </tr>
            ))
          ) : (
            <TableFallback colSpan={columnsData.length} />
          )}
        </TableBody>
      </Table>

      {withFilters && (
        <TableFooter
          page={page}
          pageSize={pageSize}
          isLoading={isLoading}
          total={tableData?.total}
          hasData={Boolean(tableData)}
          setParams={setParams}
          label="Orders"
        />
      )}

      {selectedTrade && (
        <TradeDetailsSheet
          trade={selectedTrade}
          isOpen={isDialogOpen}
          onClose={() => setIsDialogOpen(false)}
        />
      )}
    </>
  )
}

export default OrdersTable
