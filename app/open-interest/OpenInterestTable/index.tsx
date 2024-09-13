'use client'

import React, { useMemo, useState } from 'react'
import {
  flexRender,
  useReactTable,
  getCoreRowModel,
  createColumnHelper,
} from '@tanstack/react-table'
import { Search, Settings, Share2, Star } from 'lucide-react'
import { parseAsInteger, parseAsStringEnum, useQueryStates } from 'nuqs'

import { useOIQuery } from '../hooks'

import OICell from './OICell'
import { Button, Image, Input, Skeleton, TabButton } from '../../../components/ui'
import TableFooter from '../../../components/TableFooter'
import TableFallback from '../../../components/TableFallback'

import { cn } from '../../../utils'
import { OIEntry } from '../types'
import { ExchangeType, exchangeTypeLabelMap } from '../../../types'
import { ProtocolKeys, PROTOCOLS } from '../../../constants/protocols'
import ExchangesDialog from '../../funding-rate/ExchangesDialog'
import { useIsDesktop } from '../../../hooks'
import useDebounce from '../../../hooks/useDebounce'

const columnHelper = createColumnHelper<OIEntry>()

const PAGE_SIZE = 10

type Props = {
  protocols: ProtocolKeys[]
  setProtocols: (protocols: ProtocolKeys[]) => void
}

const OpenInterestTable = ({ protocols, setProtocols }: Props) => {
  const [{ page, primaryTab }, setParams] = useQueryStates({
    page: parseAsInteger.withDefault(0),
    primaryTab: parseAsStringEnum(Object.values(ExchangeType)).withDefault(ExchangeType.BOTH),
  })

  const [inputValue, setInputValue] = useState('')

  const debouncedInput = useDebounce(inputValue, 500)

  const isDesktop = useIsDesktop()

  const { data: tableData, isLoading } = useOIQuery({
    exchange: primaryTab,
    protocols,
    side: 'BOTH',
    offset: PAGE_SIZE * page,
    limit: PAGE_SIZE,
    tokenFilter: debouncedInput,
  })

  const data = useMemo(
    () => (isLoading ? Array(10).fill({}) : tableData?.data || []),
    [tableData, isLoading]
  )

  const columns = useMemo(
    () => [
      columnHelper.display({
        header: 'Token',
        cell: ({ row }) => (
          <div className="flex items-center gap-2 px-4 py-3">
            <Star className="stroke-destructive-focus mr-1" size={16} />
            <Image
              alt=""
              src={row.original.token.image || ''}
              className="size-4 rounded-full border border-border"
            />
            <p>{row.original.token.denom}</p>
          </div>
        ),
      }),
      ...protocols.map((key) =>
        columnHelper.display({
          id: PROTOCOLS[key].name,
          header: () => (
            <div className="flex w-full items-center gap-2">
              <Image
                alt=""
                src={PROTOCOLS[key].image}
                className="size-4 rounded-full border border-border"
              />
              <p>{PROTOCOLS[key].name}</p>
            </div>
          ),
          cell: ({ row }) => <OICell data={row.original} protocol={PROTOCOLS[key].key} />,
        })
      ),
    ],
    [protocols]
  )

  const columnsData = useMemo(
    () =>
      isLoading
        ? columns.map((col) => ({
            ...col,
            cell: () => (
              <div className="flex size-full px-4 py-3">
                <Skeleton className="h-9 w-full" />
              </div>
            ),
          }))
        : columns,
    [isLoading, columns]
  )

  const table = useReactTable<OIEntry>({
    data,
    columns: columnsData,
    getCoreRowModel: getCoreRowModel(),
    debugTable: true,
    manualPagination: true,
  })

  return (
    <>
      <div className="mb-6 flex items-center justify-between">
        <div className="flex items-center gap-3">
          {Object.values(ExchangeType).map((tab, index) => (
            <TabButton
              key={index}
              active={primaryTab === tab}
              onClick={() => setParams({ primaryTab: tab })}
            >
              {exchangeTypeLabelMap[tab]}
            </TabButton>
          ))}
        </div>

        <div className="flex items-center gap-4">
          {isDesktop ? (
            <>
              <Input
                value={inputValue}
                prefix={<Search size={16} />}
                placeholder="Search for a token"
                onChange={(e) => setInputValue(e.target.value)}
              />

              <ExchangesDialog setProtocols={(protocols) => setProtocols(protocols)} />

              <Button variant="outline" className="grid place-content-center !p-[10px]">
                <Share2 size={16} className="stroke-destructive-focus" />
              </Button>
            </>
          ) : (
            <>
              <Button variant="outline" className="grid place-content-center !p-[10px]">
                <Search size={16} />
              </Button>

              <Button variant="outline" className="grid place-content-center !p-[10px]">
                <Settings size={16} />
              </Button>
            </>
          )}
        </div>
      </div>

      <div className="custom-scrollbar relative overflow-auto rounded-t-[10px] border border-border-background">
        <table className="size-full border-collapse">
          <thead className="border-b border-border-background">
            {table.getHeaderGroups().map((headerGroup) => (
              <tr key={headerGroup.id} className="flex">
                {headerGroup.headers.map((header) => (
                  <th
                    key={header.id}
                    colSpan={header.colSpan}
                    className={cn(
                      'flex flex-1 truncate px-4 py-3 font-normal leading-none text-text-secondary',
                      { ['justify-end']: header.id !== 'Token' }
                    )}
                  >
                    {!header.isPlaceholder && (
                      <div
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
                  </th>
                ))}
              </tr>
            ))}
          </thead>

          <tbody>
            {table.getRowModel().rows?.length ? (
              table.getRowModel().rows.map((row, index) => (
                <tr key={row.id} className="flex w-full">
                  {row.getVisibleCells().map((cell) => (
                    <td
                      key={cell.id}
                      className={cn('flex flex-1 items-center truncate', {
                        'border-t border-border-background': index > 0,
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
          </tbody>
        </table>
      </div>

      <TableFooter
        page={page}
        pageSize={PAGE_SIZE}
        isLoading={isLoading}
        total={tableData?.total}
        hasData={Boolean(tableData)}
        setParams={setParams}
        showTotal={false}
        showPageSize={false}
      />
    </>
  )
}

export default OpenInterestTable
