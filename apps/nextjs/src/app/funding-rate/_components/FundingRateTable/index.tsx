"use client"

import React, { useMemo, useState } from "react"
import {
  createColumnHelper,
  flexRender,
  getCoreRowModel,
  useReactTable,
} from "@tanstack/react-table"
import { Search, Star } from "lucide-react"
import { parseAsInteger, parseAsStringEnum, useQueryStates } from "nuqs"

import { useDebounce } from "@shotgun/hooks"
import { useFRQuery } from "@shotgun/hooks/funding-rate"

import ExchangesDialog from "../../../../components/ExchangesDialog"
import SearchTokenDialog from "../../../../components/SearchTokenDialog"
import { Image, Input, Skeleton } from "../../../../components/ui"
import {
  HeaderTableRow,
  TableBody,
  TableFallback,
  TableFooter,
  TableHeader,
} from "../../../../components/ui/Table"

import { PROTOCOLS } from "@shotgun/constants/protocols"
import { ExchangeType } from "@shotgun/types"
import { FREntry } from "@shotgun/types/funding-rate"
import { ProtocolKeys } from "@shotgun/types/protocols"
import { cn } from "@shotgun/utils"
import { useSettingsStore } from "@shotgun/zustand"

import { perpsApiBaseUrl } from "~/constants"
import { useIsDesktop } from "~/context/ScreenWidthProvider"
import FRCell from "./FRCell"

const columnHelper = createColumnHelper<FREntry>()

const PAGE_SIZE = 10

type Props = {
  protocols: ProtocolKeys[]
  setProtocols: (protocols: ProtocolKeys[]) => void
}

const FundingRateTable = ({ protocols, setProtocols }: Props) => {
  const [{ page, exchange }, setParams] = useQueryStates({
    page: parseAsInteger.withDefault(0),
    exchange: parseAsStringEnum(Object.values(ExchangeType)).withDefault(ExchangeType.BOTH),
  })

  const [inputValue, setInputValue] = useState("")

  const debouncedInput = useDebounce(inputValue, 500)

  const favorites = useSettingsStore((s) => s.favorites.fr)
  const { toggleFRFavorite } = useSettingsStore((s) => s.actions)

  const { data: tableData, isLoading } = useFRQuery(perpsApiBaseUrl, {
    exchange,
    offset: PAGE_SIZE * page,
    limit: PAGE_SIZE,
    protocols,
    tokenFilter: debouncedInput,
  })

  const data = useMemo(() => {
    if (isLoading) {
      return Array(PAGE_SIZE).fill({}) as FREntry[]
    }

    return tableData?.data ?? []
  }, [isLoading, tableData])

  const columns = useMemo(
    () => [
      columnHelper.display({
        header: "Token",
        cell: ({ row }) => (
          <div className="flex items-center gap-1.5 px-3 py-2">
            <button onClick={() => toggleFRFavorite(row.original.token.denom)}>
              <Star
                className={cn(
                  "mr-1 size-3",
                  favorites.includes(row.original.token.denom)
                    ? "stroke-primary"
                    : "stroke-text-muted hover:stroke-text-secondary"
                )}
                size={16}
              />
            </button>

            <Image
              alt=""
              src={row.original.token.image ?? undefined}
              className="size-4 rounded-full"
            />
            <p className="text-muted-foreground">{row.original.token.denom}</p>
          </div>
        ),
      }),
      ...protocols
        .filter((key) => !PROTOCOLS[key].noFR)
        .map((key) =>
          columnHelper.display({
            id: PROTOCOLS[key].name,
            header: () => (
              <div className="flex w-full items-center gap-2">
                <Image alt="" src={PROTOCOLS[key].image} className="size-4 rounded-full" />
                <p>{PROTOCOLS[key].name}</p>
              </div>
            ),
            cell: ({ row }) => <FRCell data={row.original} protocol={PROTOCOLS[key].key} />,
          })
        ),
    ],
    [favorites, protocols, toggleFRFavorite]
  )

  const columnsData = useMemo(
    () =>
      isLoading
        ? columns.map((col) => ({ ...col, cell: () => <Skeleton className="h-8 w-full lg:h-9" /> }))
        : columns,
    [isLoading, columns]
  )

  const table = useReactTable<FREntry>({
    data,
    columns: columnsData,
    getCoreRowModel: getCoreRowModel(),
    debugTable: true,
    manualPagination: true,
  })

  const isDesktop = useIsDesktop()

  return (
    <>
      <div className="mb-3 flex items-center justify-between p-3 lg:mb-5 lg:p-0">
        <div className="flex items-center gap-3">
          {/* {Object.values(ExchangeType).map((tab, index) => (
            <TabButton
              key={index}
              secondary
              active={primaryTab === tab}
              onClick={() => setParams({ primaryTab: tab })}
            >
              {exchangeTypeLabelMap[tab]}
            </TabButton>
          ))} */}
        </div>

        <div className="flex items-center gap-4">
          {isDesktop ? (
            <Input
              value={inputValue}
              prefix={<Search size={16} />}
              placeholder="Search for a token"
              onChange={(e) => setInputValue(e.target.value)}
            />
          ) : (
            <SearchTokenDialog onSubmitClick={setInputValue} />
          )}

          <ExchangesDialog setProtocols={setProtocols} />
        </div>
      </div>

      <div className="bg-card/[0.02] border-border/[0.05] relative flex size-full flex-col overflow-auto border lg:rounded-md">
        <div className="custom-scrollbar relative size-full overflow-auto">
          <table className="size-full border-collapse">
            <TableHeader>
              {table.getHeaderGroups().map((headerGroup) => (
                <HeaderTableRow key={headerGroup.id}>
                  {headerGroup.headers.map((header) => (
                    <th
                      key={header.id}
                      colSpan={header.colSpan}
                      className={cn(
                        "text-muted-foreground border-border/[0.05] flex min-w-[136px] flex-1 truncate border px-3 py-1.5 font-normal lg:px-3 lg:py-2 lg:leading-none",
                        { ["justify-end"]: header.id !== "Token" }
                      )}
                    >
                      {!header.isPlaceholder && (
                        <div
                          className={cn(
                            "flex items-center gap-1 truncate",
                            header.column.getCanSort()
                              ? "hover:text-text cursor-pointer select-none"
                              : "pointer-events-none"
                          )}
                        >
                          {flexRender(header.column.columnDef.header, header.getContext())}
                        </div>
                      )}
                    </th>
                  ))}
                </HeaderTableRow>
              ))}
            </TableHeader>
          </table>
          <table>
            <TableBody>
              {table.getRowModel().rows.length ? (
                table.getRowModel().rows.map((row) => (
                  <tr key={row.id} className="flex w-full">
                    {row.getVisibleCells().map((cell) => (
                      <td
                        key={cell.id}
                        className={cn(
                          "border-border/[0.05] flex min-w-[136px] flex-1 items-center truncate border",
                          { ["justify-end"]: cell.column.id !== "Token" }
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
            </TableBody>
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
      </div>
    </>
  )
}

export default FundingRateTable
