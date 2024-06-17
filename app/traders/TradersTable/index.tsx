import React, { useState, useMemo, useRef } from 'react'
import {
  parseAsInteger,
  parseAsBoolean,
  useQueryStates,
  parseAsStringEnum,
  parseAsStringLiteral,
} from 'nuqs'
import { useRouter } from 'next/navigation'
import Skeleton from 'react-loading-skeleton'
import { useVirtualizer } from '@tanstack/react-virtual'
import { ChevronDown, ChevronLeft, ChevronRight, ChevronUp, Search } from 'react-feather'
import { flexRender, useReactTable, getCoreRowModel, VisibilityState } from '@tanstack/react-table'

import useTradersQuery, { Pagination } from '../../../hooks/useTradersQuery'

import {
  Select,
  SelectItem,
  SelectValue,
  SelectTrigger,
  SelectContent,
} from '../../../components/ui/Select'
import Switch from '../../../components/ui/Switch'
import { Input, TabSwitch } from '../../../components/ui'

import { cn } from '../../../utils'
import { columns } from './columns'
import { MarketKeys } from '../../../constants/markets'
import { Filter, SortDir, Tier, TraderStats, tierLabelMap } from '../../../types'

const sortByArray = [
  'first_open_trade',
  'last_closed_trade',
  'pnl',
  'avg_volume',
  'roi',
  'trade_count',
  'win_rate',
  'avg_leverage',
  'max_drawdown',
] as const

type SortType = (typeof sortByArray)[number]

const initialGlobalColumnVisibility = {
  total_gain: false,
  total_loss: false,
  min_roi: false,
  max_roi: false,
  wins: false,
  losses: false,
  win_loss_ratio: false,
  order_pos_ratio: false,
  pnl_ratio: false,
  profit_factor: false,
  profit_rate: false,
  min_leverage: false,
  max_leverage: false,
  avg_duration: false,
  min_duration: false,
  max_duration: false,
  max_drawdown_pnl: false,
}

type Props = {
  protocolsState: [MarketKeys[], React.Dispatch<React.SetStateAction<MarketKeys[]>>]
}

const TradersTable = ({ protocolsState }: Props) => {
  const [activeTab, setActiveTab] = useState<'Perps' | 'Spot'>('Perps')
  const [inputValue, setInputValue] = useState('')
  const [statsFilter] = useState<Filter[]>([])
  const [pagination] = useState<Pagination>([])

  const initialVisibility = initialGlobalColumnVisibility
  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>(initialVisibility)

  const [{ openOrders, tier, page, pageSize, sortBy, sortDir }, setParams] = useQueryStates({
    openOrders: parseAsBoolean.withDefault(false),
    tier: parseAsStringEnum(Object.values(Tier)).withDefault(Tier.TWO_MONTHS),
    page: parseAsInteger.withDefault(0),
    pageSize: parseAsInteger.withDefault(100),
    sortBy: parseAsStringLiteral(sortByArray).withDefault('pnl'),
    sortDir: parseAsStringLiteral(Object.values(SortDir)).withDefault(SortDir.DESC),
  })

  const router = useRouter()

  // const { data: generalStats, isError } = useGeneralStatsQuery(inputValue)

  const { data: tableData, isLoading } = useTradersQuery(
    tier,
    sortBy,
    sortDir,
    pageSize * page,
    pageSize,
    openOrders,
    protocolsState[0],
    statsFilter,
    pagination
  )

  const data = useMemo(
    () => (isLoading ? Array(pageSize).fill({}) : tableData?.response || []),
    [isLoading, pageSize, tableData]
  )

  const columnsData = useMemo(
    () =>
      isLoading
        ? columns.map((col, index) => ({
            ...col,
            cell: () =>
              index === 0 ? (
                <div className="flex h-[38px] items-center gap-3">
                  <Skeleton className="h-8 w-8 rounded-full" />
                  <div>
                    <Skeleton className="w-full min-w-[100px] flex-1" />
                    <Skeleton className="h-3 w-full min-w-[100px] flex-1" />
                  </div>
                </div>
              ) : (
                <Skeleton className="w-full min-w-[50px] flex-1" />
              ),
          }))
        : columns,
    [isLoading]
  )

  const table = useReactTable<TraderStats>({
    data,
    columns: columnsData,
    state: { columnVisibility },

    getCoreRowModel: getCoreRowModel(),
    onColumnVisibilityChange: setColumnVisibility,

    debugTable: true,
  })

  //The virtualizer needs to know the scrollable container element
  const tableContainerRef = useRef<HTMLDivElement>(null)

  const { rows } = table.getRowModel()

  const rowVirtualizer = useVirtualizer({
    count: rows.length,
    estimateSize: () => 63, //estimate row height for accurate scrollbar dragging
    getScrollElement: () => tableContainerRef.current,
    //measure dynamic row height, except in firefox because it measures table border height incorrectly
    measureElement:
      typeof window !== 'undefined' && navigator.userAgent.indexOf('Firefox') === -1
        ? (element) => element?.getBoundingClientRect().height
        : undefined,
    overscan: 5,
  })

  const handleSubmit = () => {
    // if (!generalStats || isError) {
    //   notify('error', 'Invalid trader address')
    // } else {
    //   router.replace(`/traders-explorer/${inputValue}?protocol=${generalStats.protocol}`)
    // }
  }

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between px-5 py-[10px]">
        <div className="flex flex-1 items-center gap-6">
          <TabSwitch
            activeTab={activeTab}
            tabs={[
              { value: 'Perps', label: 'Perps' },
              { value: 'Spot', label: 'Spot' },
            ]}
            onChange={setActiveTab}
          />

          <form
            className="w-full"
            onSubmit={(e) => {
              e.preventDefault()
              handleSubmit()
            }}
          >
            <Input
              inputSize="small"
              prefix={<Search size={16} className="stroke-text-secondary" />}
              value={inputValue}
              className="w-fit bg-transparent"
              inputClassname="!placeholder:text-text-muted"
              placeholder="Search for a trader address"
              onChange={(e) => setInputValue(e.target.value)}
            />
          </form>
        </div>

        <div className="flex justify-end gap-4">
          <div className="flex items-center gap-3">
            <p className="text-text-secondary">Open Orders</p>
            <Switch
              checked={openOrders}
              onCheckedChange={() => setParams({ openOrders: !openOrders })}
            />
          </div>

          <Select defaultValue={tier} onValueChange={(val) => setParams({ tier: val as Tier })}>
            <SelectTrigger className="w-[100px]">
              <SelectValue placeholder="Sort By" />
            </SelectTrigger>
            <SelectContent>
              {Object.values(Tier).map((entry) => (
                <SelectItem key={entry} value={entry}>
                  {tierLabelMap[entry]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          {/* <FiltersButton
            protocolsOnly
            tokensState={[selectedTokens, setSelectedTokens]}
            protocolsState={[selectedProtocols, setSelectedProtocols]}
          /> */}
        </div>
      </div>

      {/* <FiltersSelection
        tokensState={[selectedTokens, setSelectedTokens]}
        protocolsState={[selectedProtocols, setSelectedProtocols]}
      /> */}

      <div
        ref={tableContainerRef}
        className="custom-scrollbar relative h-full overflow-auto border border-border-background"
      >
        <table className="grid border-collapse">
          <thead className="sticky top-0 z-10 grid border-b border-border-background">
            {table.getHeaderGroups().map((headerGroup) => (
              <tr key={headerGroup.id} className="flex w-full">
                {headerGroup.headers.map((header) => (
                  <th
                    key={header.id}
                    className={cn(
                      'flex flex-1 truncate bg-background px-4 py-3 font-normal leading-none text-text-secondary',
                      { 'justify-end': header.id !== 'Account' }
                    )}
                    style={{ width: header.getSize() }}
                  >
                    {!header.isPlaceholder && (
                      <div
                        onClick={() => {
                          setParams({
                            sortBy: header.id as SortType,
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

                        {header.column.getCanSort() && (
                          <>
                            {sortBy === header.id ? (
                              <>
                                {sortDir === 'asc' ? (
                                  <ChevronDown size={12} />
                                ) : sortDir === 'desc' ? (
                                  <ChevronUp size={12} />
                                ) : (
                                  <></>
                                )}
                              </>
                            ) : (
                              <></>
                            )}
                          </>
                        )}
                      </div>
                    )}
                  </th>
                ))}
              </tr>
            ))}
          </thead>

          <tbody
            className="relative grid"
            style={{ height: data.length === 0 ? '100%' : `${rowVirtualizer.getTotalSize()}px` }} //tells scrollbar how big the table is
          >
            {!isLoading && data.length === 0 ? (
              <>{/* <TableFallback colSpan={columnsData.length} /> */}</>
            ) : (
              <>
                {rowVirtualizer.getVirtualItems().map((virtualRow) => {
                  const row = rows[virtualRow.index]

                  return (
                    <tr
                      data-index={virtualRow.index} //needed for dynamic row height measurement
                      ref={(node) => rowVirtualizer.measureElement(node)} //measure dynamic row height
                      key={row.id}
                      onClick={() =>
                        !isLoading &&
                        router.push(
                          `/traders-explorer/${row.original.wallet_address}?protocol=${row.original.protocol}`
                        )
                      }
                      className="absolute flex w-full cursor-pointer hover:bg-hover"
                      style={{ transform: `translateY(${virtualRow.start}px)` }} //this should always be a `style` as it changes on scroll
                    >
                      {row.getVisibleCells().map((cell) => (
                        <td
                          key={cell.id}
                          style={{ width: cell.column.getSize() }}
                          className={cn(
                            'flex flex-1 items-center truncate border-b border-border-background px-4 py-3',
                            { 'justify-end': cell.column.id !== 'Account' }
                          )}
                        >
                          {flexRender(cell.column.columnDef.cell, cell.getContext())}
                        </td>
                      ))}
                    </tr>
                  )
                })}
              </>
            )}
          </tbody>
        </table>
      </div>

      <div className="flex items-center justify-between border-x border-b border-border-background px-4 py-2">
        <p>
          X<span className="text-text-secondary"> of {'Y'} Traders</span>
        </p>

        <div className="flex items-center gap-2">
          <p className="mr-4 text-xs text-text-secondary">Results Per Page</p>

          <Select
            defaultValue={String(pageSize)}
            onValueChange={(val) => setParams({ pageSize: Number(val) })}
          >
            <SelectTrigger size="sm" className="w-[70px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {['20', '50', '100'].map((entry) => (
                <SelectItem key={entry} value={entry}>
                  {entry}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <div className="h-full w-px bg-border" />

          <button
            onClick={() => setParams({ page: page - 1 })}
            disabled={page + 1 === 1 || !tableData}
            className="p-[6px] text-text-secondary hover:bg-hover disabled:pointer-events-none disabled:text-text-muted"
          >
            <ChevronLeft size={20} />
          </button>

          {isLoading ? (
            <>
              <div className="flex gap-2">
                <Skeleton className="h-[14px] w-2" /> / <Skeleton className="h-[14px] w-2" />
              </div>
            </>
          ) : (
            <>
              <p className="text-xs">{page + 1}</p>

              <p className="text-xs text-text-secondary">
                / {Math.ceil((tableData?.total || 0) / pageSize)}
              </p>
            </>
          )}

          <button
            onClick={() => setParams({ page: page + 1 })}
            disabled={!tableData || page + 1 === Math.ceil(tableData.total / pageSize)}
            className="p-[6px] text-text-secondary hover:bg-hover disabled:pointer-events-none disabled:text-text-muted"
          >
            <ChevronRight size={20} />
          </button>
        </div>
      </div>
    </div>
  )
}

export default TradersTable
