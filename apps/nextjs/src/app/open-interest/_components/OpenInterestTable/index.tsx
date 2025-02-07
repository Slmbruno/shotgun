"use client"

import React, { useMemo, useState } from "react"
import {
  createColumnHelper,
  flexRender,
  getCoreRowModel,
  useReactTable,
} from "@tanstack/react-table"
import { Search, Settings, Share2, Star } from "lucide-react"
import { parseAsInteger, parseAsStringEnum, useQueryStates } from "nuqs"

import { useIsDesktop } from "../../../../hooks"
import { useDebounce } from "@shotgun/hooks"
import { useOIQuery } from "@shotgun/hooks/open-interest"
import { apiBaseUrl } from "~/hooks/useCurrenciesApi"

import { Button, Image, Input, Skeleton, TabButton } from "../../../../components/ui"
import {
  HeaderTableRow,
  TableBody,
  TableFallback,
  TableFooter,
  TableHeader,
  TableWrapper,
} from "../../../../components/ui/Table"
import ExchangesDialog from "../../../funding-rate/_components/ExchangesDialog"

import { PROTOCOLS } from "@shotgun/constants/protocols"
import { ExchangeType, exchangeTypeLabelMap } from "@shotgun/types"
import { OIEntry } from "@shotgun/types/open-interest"
import { ProtocolKeys } from "@shotgun/types/protocols"
import { cn } from "@shotgun/utils"

import { useSettingsStore } from "~/stores"
import { copyClipboard } from "~/utils"
import OICell from "./OICell"

const columnHelper = createColumnHelper<OIEntry>()

const PAGE_SIZE = 10

type Props = {
  protocols: ProtocolKeys[]
  setProtocols: (protocols: ProtocolKeys[]) => void
}

const OpenInterestTable = ({ protocols, setProtocols }: Props) => {
  const [inputValue, setInputValue] = useState("")

  const [{ page, primaryTab }, setParams] = useQueryStates({
    page: parseAsInteger.withDefault(0),
    primaryTab: parseAsStringEnum(Object.values(ExchangeType)).withDefault(ExchangeType.BOTH),
  })

  const isDesktop = useIsDesktop()
  const debouncedInput = useDebounce(inputValue, 500)

  const favorites = useSettingsStore((s) => s.favorites.oi)
  const { toggleOIFavorite } = useSettingsStore((s) => s.actions)

  const { data: tableData, isLoading } = useOIQuery(apiBaseUrl, {
    exchange: primaryTab,
    protocols,
    side: "BOTH",
    offset: PAGE_SIZE * page,
    limit: PAGE_SIZE,
    tokenFilter: debouncedInput,
  })

  const data = useMemo(() => {
    if (isLoading) {
      return Array(10).fill({}) as OIEntry[]
    }

    return tableData?.data ?? []
  }, [isLoading, tableData])

  const columns = useMemo(
    () => [
      columnHelper.display({
        header: "Token",
        cell: ({ row }) => (
          <div className="flex items-center gap-1.5 px-3 py-2">
            <button onClick={() => toggleOIFavorite(row.original.token.denom)}>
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
              src={row.original.token.image ?? ""}
              className="size-4 rounded-full border border-border"
            />
            <p>{row.original.token.denom}</p>
          </div>
        ),
      }),
      ...protocols
        .filter((key) => !PROTOCOLS[key].noOI)
        .map((key) =>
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
    [favorites, protocols, toggleOIFavorite]
  )

  const columnsData = useMemo(
    () =>
      isLoading
        ? columns.map((col) => ({
            ...col,
            cell: () => <Skeleton className="h-[52px] w-full" />,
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
      <h1 className="hidden text-lg font-semibold lg:mb-6 lg:block lg:text-2xl">Open Interest</h1>

      <div className="flex items-center justify-between p-3 lg:mb-5 lg:p-0">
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

              <Button
                size="icon"
                variant="outline"
                onClick={() => copyClipboard(window.location.href)}
              >
                <Share2 className="size-3 lg:size-4" />
              </Button>
            </>
          ) : (
            <>
              <Button variant="outline" size="icon" className="grid place-content-center">
                <Search className="size-3 lg:size-4" />
              </Button>

              <Button variant="outline" size="icon" className="grid place-content-center">
                <Settings className="size-3 lg:size-4" />
              </Button>
            </>
          )}
        </div>
      </div>

      <TableWrapper>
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
                        "flex min-w-[136px] flex-1 truncate px-3 py-1.5 font-normal text-text-secondary lg:px-3 lg:py-2 lg:leading-none",
                        { ["justify-end"]: header.id !== "Token" }
                      )}
                    >
                      {!header.isPlaceholder && (
                        <div
                          className={cn(
                            "flex items-center gap-1 truncate",
                            header.column.getCanSort()
                              ? "cursor-pointer select-none hover:text-text"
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

            <TableBody>
              {table.getRowModel().rows.length ? (
                table.getRowModel().rows.map((row, index) => (
                  <tr key={row.id} className="flex w-full">
                    {row.getVisibleCells().map((cell) => (
                      <td
                        key={cell.id}
                        className={cn("flex min-w-[136px] flex-1 items-center truncate", {
                          ["justify-end"]: cell.column.id !== "Token",
                          "border-t border-border-background": index > 0,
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
      </TableWrapper>
    </>
  )
}

export default OpenInterestTable
