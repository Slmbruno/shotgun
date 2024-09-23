'use client'

import React, { useState, useMemo, useRef } from 'react'
import { parseAsInteger, parseAsBoolean, useQueryStates, parseAsStringLiteral } from 'nuqs'
import { useRouter } from 'next/navigation'
import { ChevronDown, ChevronUp } from 'lucide-react'
import { useVirtualizer } from '@tanstack/react-virtual'
import { flexRender, useReactTable, getCoreRowModel, VisibilityState } from '@tanstack/react-table'

import { useIsDesktop } from '../../../hooks'
import useGetFavoritesList from '../Favorites/useGetFavoritesList'
import useTradersQuery from '../../../hooks/queries/useTradersQuery'

import {
  Select,
  SelectItem,
  SelectValue,
  SelectTrigger,
  SelectContent,
} from '../../../components/ui/Select'
import ProtocolsDialog from './ProtocolsDialog'
import Switch from '../../../components/ui/Switch'
import TableFooter from '../../../components/TableFooter'
import { Skeleton, TabSwitch } from '../../../components/ui'
import TableFallback from '../../../components/TableFallback'

import { cn } from '../../../utils'
import { columns } from './columns'
import { ProtocolKeys } from '../../../constants/protocols'
import useSettingsStore from '../../../stores/useSettingsStore'
import { Pagination, SortDir, Tier, TraderStats, tierLabelMap } from '../../../types'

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

type Props = {
  protocols: ProtocolKeys[]
  tier: Tier
  setTier: (tier: Tier) => void
}

const TradersTable = ({ protocols, tier, setTier }: Props) => {
  const [pagination] = useState<Pagination>([]) // TODO
  const [activeTab, setActiveTab] = useState<'Perps' | 'Spot'>('Perps')
  const [selectedProtocols, setSelectedProtocols] = useState<ProtocolKeys[]>([])

  const router = useRouter()
  const isDesktop = useIsDesktop()

  const wallet = useSettingsStore((s) => s.wallet)
  const filters = useSettingsStore((s) => s.filters)
  const initialVisibility = useSettingsStore((s) => s.globalColumnVisibility)

  const [{ openOrders, page, pageSize, sortBy, sortDir, favorites }, setParams] = useQueryStates({
    favorites: parseAsBoolean,
    openOrders: parseAsBoolean.withDefault(false),
    page: parseAsInteger.withDefault(0),
    pageSize: parseAsInteger.withDefault(100),
    sortBy: parseAsStringLiteral(sortByArray).withDefault('pnl'),
    sortDir: parseAsStringLiteral(Object.values(SortDir)).withDefault(SortDir.DESC),
  })

  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>(initialVisibility)
  const { data: favoritesList } = useGetFavoritesList()

  const tradersAddresses = useMemo(() => {
    if (!favorites) return []

    const favoriteAddressesList = new Set<string>()

    favoritesList?.forEach((list) =>
      list.list_users.forEach((address) => favoriteAddressesList.add(address))
    )

    return Array.from(favoriteAddressesList)
  }, [favorites, favoritesList])

  const { data: tableData, isLoading } = useTradersQuery(
    tier,
    sortBy,
    sortDir,
    pageSize * page,
    pageSize,
    protocols,
    Object.values(filters).filter((filter) => filter.isActive),
    pagination,
    openOrders,
    tradersAddresses
  )

  const data = useMemo(() => {
    if (favorites) {
      return isLoading ? Array(pageSize).fill({}) : tableData?.response || []
    }

    return isLoading ? Array(pageSize).fill({}) : tableData?.response || []
  }, [favorites, isLoading, pageSize, tableData?.response])

  const columnsData = useMemo(
    () =>
      isLoading
        ? columns.map((col, index) => ({
            ...col,
            cell: () =>
              index === 0 ? (
                <div className="flex h-[38px] items-center gap-3">
                  <Skeleton className="size-8 rounded-full" />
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

  return (
    <div className="flex size-full flex-col">
      {isDesktop ? (
        <div className="flex items-center justify-between px-5 py-[10px]">
          <TabSwitch
            activeTab={activeTab}
            tabs={[
              { value: 'Perps', label: 'Perps' },
              { value: 'Spot', label: 'Spot' },
            ]}
            onChange={setActiveTab}
          />

          <div className="flex justify-end gap-4">
            <div className="flex items-center gap-3">
              <p className="text-text-secondary">Open Orders</p>
              <Switch
                checked={openOrders}
                onCheckedChange={() => setParams({ openOrders: !openOrders })}
              />
            </div>

            <Select defaultValue={tier} onValueChange={(val) => setTier(val as Tier)}>
              <SelectTrigger className="w-fit">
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
          </div>
        </div>
      ) : (
        <div className="flex items-center justify-between px-3 py-[10px]">
          <Select
            defaultValue={openOrders.toString()}
            onValueChange={(val) => setParams({ openOrders: val === 'true' ? true : false })}
          >
            <SelectTrigger size="sm" className="border-none">
              <SelectValue placeholder="Sort By" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="false">All Traders</SelectItem>
              <SelectItem value="Open">Open Orders</SelectItem>
            </SelectContent>
          </Select>

          <div className="flex items-center gap-3">
            <Select defaultValue={tier} onValueChange={(val) => setTier(val as Tier)}>
              <SelectTrigger size="sm" className="border-none">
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

            <ProtocolsDialog itemsState={[selectedProtocols, setSelectedProtocols]} />
          </div>
        </div>
      )}

      <div
        ref={tableContainerRef}
        className="custom-scrollbar relative h-full w-full overflow-auto"
      >
        <table className="size-full border-collapse">
          <thead className="sticky top-0 z-10 text-xs lg:text-sm">
            {table.getHeaderGroups().map((headerGroup) => (
              <tr key={headerGroup.id} className="flex border-y border-border-secondary">
                {headerGroup.headers.map((header) => (
                  <th
                    key={header.id}
                    className={cn(
                      'flex truncate bg-background px-3 py-1.5 font-normal text-text-secondary lg:px-4 lg:py-3 lg:leading-none',
                      {
                        'flex-[2]': header.id === 'Account',
                        'w-8 !pr-0': header.id === 'Favorites',
                        'flex-1 justify-end': header.id !== 'Account' && header.id !== 'Favorites',
                      }
                    )}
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
            className="relative text-xxs lg:text-sm"
            style={{ height: data.length === 0 ? '100%' : `${rowVirtualizer.getTotalSize()}px` }} //tells scrollbar how big the table is
          >
            {table.getRowModel().rows?.length ? (
              rowVirtualizer.getVirtualItems().map((virtualRow) => {
                const row = rows[virtualRow.index]

                return (
                  <tr
                    data-index={virtualRow.index} //needed for dynamic row height measurement
                    ref={(node) => rowVirtualizer.measureElement(node)} //measure dynamic row height
                    key={row.id}
                    onClick={() =>
                      !isLoading &&
                      router.push(
                        `/traders/${row.original.wallet_address}${row.original.protocol ? `?protocol=${row.original.protocol}` : ''}`
                      )
                    }
                    className={cn(
                      'absolute flex w-full cursor-pointer even:bg-[#13141D] hover:bg-hover',
                      {
                        'bg-gradient-to-r from-[rgba(217,251,205,0.05)] to-[rgba(23,26,43,0.05)]':
                          row.original.wallet_address === wallet?.address,
                      }
                    )}
                    style={{ transform: `translateY(${virtualRow.start}px)` }} //this should always be a `style` as it changes on scroll
                  >
                    {row.getVisibleCells().map((cell) => (
                      <td
                        key={cell.id}
                        className={cn('flex items-center truncate px-3 py-2 lg:px-4 lg:py-3', {
                          'w-8 !pr-0': cell.column.id === 'Favorites',
                          'flex-[2]': cell.column.id === 'Account',
                          'flex-1 justify-end':
                            cell.column.id !== 'Account' && cell.column.id !== 'Favorites',
                        })}
                      >
                        {flexRender(cell.column.columnDef.cell, cell.getContext())}
                      </td>
                    ))}
                  </tr>
                )
              })
            ) : (
              <TableFallback colSpan={columnsData.length} />
            )}
          </tbody>
        </table>
      </div>

      <TableFooter
        page={page}
        pageSize={pageSize}
        isLoading={isLoading}
        total={tableData?.total}
        hasData={Boolean(tableData)}
        setParams={setParams}
      />
    </div>
  )
}

export default TradersTable
