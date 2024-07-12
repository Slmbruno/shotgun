'use client'

import React, { Fragment, useEffect, useMemo, useState } from 'react'
import {
  flexRender,
  useReactTable,
  getCoreRowModel,
  createColumnHelper,
  getExpandedRowModel,
  ExpandedState,
} from '@tanstack/react-table'
import { ChevronRight, Search } from 'react-feather'
import { AnimatePresence, motion } from 'framer-motion'
import { parseAsStringLiteral, useQueryState } from 'nuqs'

import { useMarketTokens } from '../../../hooks'
import { useGlobalStatsAggregatedQuery } from '../../../hooks/queries'

import RowDetails from './RowDetails'
import FiltersDialog from './FiltersDialog'
import FiltersSelection from './FiltersSelection'
import TableFallback from '../../../components/TableFallback'
import CurrencyCell from '../../../components/tableCells/OpenInterestCell'
import { Image, ImagesStack, Input, Skeleton, TabSwitch } from '../../../components/ui'

import { cn } from '../../../utils'
import { MarketGlobalStats } from '../../../types'
import { Cell } from '../../../components/tableCells'
import { formatPercentage } from '../../../utils/format'
import { MARKETS, MarketKeys, aggregatedPairs } from '../../../constants/markets'

const columnHelper = createColumnHelper<MarketGlobalStats>()

const tabs = ['tokens', 'protocols'] as const

const MarketsTable = () => {
  const [inputValue, setInputValue] = useState('')
  const [selectedTokens, setSelectedTokens] = useState<string[]>([])
  const [expandedState, setExpandedState] = useState<ExpandedState>({})
  const [selectedProtocols, setSelectedProtocols] = useState<MarketKeys[]>([])

  const [activeTab, setActiveTab] = useQueryState(
    'marketsTab',
    parseAsStringLiteral(tabs).withDefault('tokens')
  )
  const { data: tokens } = useMarketTokens()

  const { data: tableData, isLoading } = useGlobalStatsAggregatedQuery(
    activeTab === 'tokens' ? 'TOKEN' : 'PROTOCOL',
    selectedTokens,
    selectedProtocols
  )

  const columns = useMemo(() => {
    const columns = [
      columnHelper.display({
        id: 'expander',
        cell: ({ row }) => (
          <AnimatePresence>
            <motion.div
              initial={{ rotate: 0, transformOrigin: 'center' }}
              animate={{ rotate: row.getIsExpanded() ? 90 : 0 }}
              transition={{ duration: 0.2 }}
              style={{ display: 'inline-block' }}
            >
              <ChevronRight size={16} />
            </motion.div>
          </AnimatePresence>
        ),
      }),
      columnHelper.display({
        header: 'Market',
        cell: ({ row }) => (
          <div className="flex items-center gap-3">
            {activeTab === 'tokens' ? (
              <>
                <Image
                  alt=""
                  src={row.original.pair?.image || ''}
                  className="size-6 rounded-full"
                />
                <div>
                  <p>{row.original.pair?.denom}</p>
                  {row.original.protocols && ( // TODO
                    <ImagesStack
                      className="mt-1"
                      images={row.original.protocols
                        .filter((entry) => aggregatedPairs[row.original.pair?.denom || '']?.[entry])
                        .map((entry) => MARKETS[entry].image)}
                    />
                  )}
                </div>
              </>
            ) : row.original.protocols && row.original.protocols?.length > 0 ? (
              <>
                {console.log(row.original.protocols)}
                {console.log(row.original.protocols)}
                {console.log(row.original.protocols[0])}
                {console.log(MARKETS[row.original.protocols[0]])}
                {console.log(MARKETS[row.original.protocols[0]].image)}
                <Image
                  alt=""
                  src={MARKETS[row.original.protocols[0]].image}
                  className="size-6 rounded-full"
                />
                <div>
                  <p>{MARKETS[row.original.protocols[0]].name}</p>
                  <ImagesStack
                    className="mt-1"
                    images={selectedTokens
                      .filter(
                        (e) =>
                          row.original.protocols?.[0] &&
                          aggregatedPairs[e][row.original.protocols[0] as MarketKeys]
                      )
                      .map((entry) => tokens?.[entry].image || '')}
                  />
                </div>
              </>
            ) : (
              <>N / A</>
            )}
          </div>
        ),
      }),
      columnHelper.display({
        header: 'Open Interest',
        cell: ({ row }) => (
          <CurrencyCell
            vol={row.original.long_total_volume + row.original.short_total_volume}
            orders={row.original.long_total_count + row.original.short_total_count}
          />
        ),
      }),
      columnHelper.display({
        header: 'Long Volume',
        cell: ({ row }) => (
          <CurrencyCell
            vol={row.original.long_total_volume}
            orders={row.original.long_total_count}
          />
        ),
      }),
      columnHelper.display({
        header: 'Short Volume',
        cell: ({ row }) => (
          <CurrencyCell
            vol={row.original.short_total_volume}
            orders={row.original.short_total_count}
          />
        ),
      }),
      columnHelper.display({
        header: 'Avg. Funding Rate',
        cell: ({}) => {
          return (
            <Cell
              colorCoded={false}
              value={55.53}
              percentage
              className="text-end text-loss-focus"
            />
          )
        },
      }),
      columnHelper.display({
        header: 'Sentiment',
        cell: ({ row }) => {
          const totalVolume = row.original.long_total_volume + row.original.short_total_volume

          const longPercentage = (row.original.long_total_volume * 100) / totalVolume

          return (
            <div className="flex w-full flex-col gap-2">
              {longPercentage > 50 ? (
                <p className="text-text-secondary">
                  Long <span className="text-text">{formatPercentage(longPercentage)}</span>
                </p>
              ) : (
                <p className="text-text-secondary">
                  Short <span className="text-text">{formatPercentage(100 - longPercentage)}</span>
                </p>
              )}
              <div className="flex h-1 w-full gap-1 rounded-3xl bg-[#C46363]">
                <div
                  className={cn('h-full rounded-3xl bg-[#539A67]')}
                  style={{ width: `${longPercentage}%` }}
                />
              </div>
            </div>
          )
        },
      }),
    ]

    return isLoading
      ? columns.map((col) => ({ ...col, cell: () => <Skeleton className="h-12 w-full" /> }))
      : columns
  }, [isLoading, activeTab, selectedTokens, tokens])

  const data = useMemo<MarketGlobalStats[]>(() => {
    if (isLoading) {
      return Array(20).fill({})
    }

    if (!tableData) {
      return []
    }

    if (!inputValue) {
      return tableData
    }

    return tableData?.filter(
      //TODO
      (entry) =>
        entry.pair?.denom.toLowerCase().includes(inputValue.toLowerCase()) ||
        (entry.protocols?.[0] &&
          MARKETS[entry.protocols?.[0]]?.name.toLowerCase().includes(inputValue.toLowerCase()))
    )
  }, [inputValue, isLoading, tableData])

  const table = useReactTable<MarketGlobalStats>({
    data,
    columns,
    state: {
      expanded: expandedState,
    },
    getRowCanExpand: () => true,
    getCoreRowModel: getCoreRowModel(),
    getExpandedRowModel: getExpandedRowModel(),
    onExpandedChange: setExpandedState,
    debugTable: true,
    manualPagination: true,
  })

  useEffect(() => {
    setExpandedState({})
  }, [activeTab])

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

      <FiltersSelection
        tokensState={[selectedTokens, setSelectedTokens]}
        protocolsState={[selectedProtocols, setSelectedProtocols]}
      />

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
                      'flex items-center truncate bg-background px-4 py-3 text-sm font-normal leading-none text-text-secondary',
                      header.id === 'expander' ? 'w-12' : 'flex-1',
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
                    onClick={() => !isLoading && row.toggleExpanded()}
                    className="flex w-full cursor-pointer hover:bg-hover"
                  >
                    {row.getVisibleCells().map((cell) => (
                      <td
                        key={cell.id}
                        className={cn(
                          'flex items-center px-4 py-3 text-sm',
                          cell.column.id === 'expander' ? 'w-12' : 'flex-1',
                          {
                            ['justify-end']:
                              cell.column.id === 'Open Interest' ||
                              cell.column.id === 'Long Volume' ||
                              cell.column.id === 'Avg. Funding Rate' ||
                              cell.column.id === 'Short Volume',
                            ['border-t border-border-background']: index > 0,
                          }
                        )}
                      >
                        {flexRender(cell.column.columnDef.cell, cell.getContext())}
                      </td>
                    ))}
                  </tr>

                  <AnimatePresence>
                    {row.getIsExpanded() && (
                      <tr className="flex w-full">
                        <td
                          className="flex w-full items-center"
                          colSpan={row.getVisibleCells().length}
                        >
                          <motion.div
                            initial="collapsed"
                            animate="open"
                            exit="collapsed"
                            variants={{
                              open: { height: 'auto', opacity: 1 },
                              collapsed: { height: 0, opacity: 0 },
                            }}
                            transition={{ duration: 0.2 }}
                            className="w-full"
                          >
                            <RowDetails
                              tokenView={activeTab === 'tokens'}
                              selectedTokens={
                                row.original.pair ? [row.original.pair.denom] : selectedTokens
                              }
                              selectedProtocols={
                                row.original.protocols ? row.original.protocols : selectedProtocols
                              }
                            />
                          </motion.div>
                        </td>
                      </tr>
                    )}
                  </AnimatePresence>
                </Fragment>
              ))
            ) : (
              <TableFallback colSpan={columns.length} />
            )}
          </tbody>
        </table>
      </div>
    </>
  )
}

export default MarketsTable
