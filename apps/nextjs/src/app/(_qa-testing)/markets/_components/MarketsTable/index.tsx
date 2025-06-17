"use client"

import React, { useCallback, useEffect, useMemo, useState } from "react"
import { flexRender, getCoreRowModel, useReactTable } from "@tanstack/react-table"
import { Search } from "lucide-react"
import { parseAsString, parseAsStringLiteral, useQueryStates } from "nuqs"

import { useGlobalStatsAggregatedQuery } from "../../_hooks"
import { useColumnVisibility } from "~/hooks"

import PerpsSwitch from "~/components/PerpsSwitch"
import { Input, Skeleton, TabSwitch } from "~/components/ui"
import {
  HeaderTableRow,
  Table,
  TableBody,
  TableCell,
  TableFallback,
  TableHead,
  TableHeader,
  TableRow,
  TableWrapper,
} from "~/components/ui/Table"

import { PERPS_PROTOCOLS } from "@shotgun/constants/protocols"
import { MarketGlobalStats } from "@shotgun/types"
import { PerpsProtocolKeys } from "@shotgun/types/protocols"
import { cn } from "@shotgun/utils"

import { useIsDesktop } from "~/context/ScreenWidthProvider"
import FiltersDialog from "../FiltersDialog"
import MarketsSheet from "../MarketsSheet"
import { columns } from "./columns"
import { mobileColumns } from "./mobileColumns"

const tabs = ["tokens", "protocols"] as const

const MarketsTable = () => {
  const [inputValue, setInputValue] = useState("")
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [selectedTokens, setSelectedTokens] = useState<string[]>([])
  const [selectedProtocols, setSelectedProtocols] = useState<PerpsProtocolKeys[]>([])
  const [selectedRow, setSelectedRow] = useState<MarketGlobalStats | null>(null)

  const isDesktop = useIsDesktop()

  const [{ marketsTab: activeTab, marketTokenId, marketProtocolId }, setParams] = useQueryStates({
    marketsTab: parseAsStringLiteral(tabs).withDefault("tokens"),
    marketTokenId: parseAsString,
    marketProtocolId: parseAsString,
  })

  const { columnVisibility, setColumnVisibility } = useColumnVisibility(
    useCallback(() => ({ "Avg. Funding Rate": activeTab === "tokens" }), [activeTab])
  )

  const { data, isLoading } = useGlobalStatsAggregatedQuery({
    tokens: selectedTokens,
    protocols: selectedProtocols,
    aggregateBy: activeTab === "tokens" ? "TOKEN" : "PROTOCOL",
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
      return Array(20).fill({}) as MarketGlobalStats[]
    }

    if (!data) return []

    const filteredData = data.filter((entry) => {
      const dataToSort =
        entry.aggregate_by === "TOKEN" ? entry.token.denom : PERPS_PROTOCOLS[entry.protocol].name

      return dataToSort.toLowerCase().includes(inputValue.toLowerCase())
    })

    return filteredData
  }, [inputValue, isLoading, data])

  const table = useReactTable<MarketGlobalStats>({
    data: tableData,
    columns: columnsData,
    state: { columnVisibility },
    getCoreRowModel: getCoreRowModel(),
    onColumnVisibilityChange: setColumnVisibility,
    debugTable: true,
    manualPagination: true,
  })

  // Automatically open the MarketsSheet if marketId exists in URL
  useEffect(() => {
    if (marketTokenId) {
      const market = tableData.find(
        (mkt) => mkt.aggregate_by === "TOKEN" && mkt.token.denom === marketTokenId
      )

      if (market) {
        setSelectedRow(market)
        setIsDialogOpen(true)
      }

      return
    }

    if (marketProtocolId) {
      const market = tableData.find(
        (mkt) =>
          mkt.aggregate_by === "PROTOCOL" &&
          mkt.protocol === (marketProtocolId as PerpsProtocolKeys)
      )

      if (market) {
        setSelectedRow(market)
        setIsDialogOpen(true)
      }
    }
  }, [marketProtocolId, marketTokenId, tableData])

  const handleRowClick = async (
    e: React.MouseEvent<HTMLTableRowElement, MouseEvent>,
    data: MarketGlobalStats
  ) => {
    e.stopPropagation()

    if (isLoading) return

    setSelectedRow(data)
    setIsDialogOpen(true)

    if (data.aggregate_by === "TOKEN") {
      await setParams({ marketTokenId: data.token.denom })
    } else {
      await setParams({ marketProtocolId: data.protocol })
    }
  }

  const handleDialogClose = async () => {
    setIsDialogOpen(false)
    await setParams({ marketTokenId: null, marketProtocolId: null })
  }

  return (
    <>
      <div className="flex justify-between gap-3 px-4 py-3 lg:px-0 lg:pt-0">
        <div className="flex w-full items-center justify-between gap-6 lg:justify-start">
          <PerpsSwitch />

          <TabSwitch
            role="market_type"
            size={isDesktop ? "md" : "sm"}
            activeTab={activeTab}
            onChange={() =>
              setParams({ marketsTab: activeTab === "tokens" ? "protocols" : "tokens" })
            }
            tabs={[
              { value: "tokens", label: "Tokens" },
              { value: "protocols", label: "Protocols" },
            ]}
          />

          {isDesktop && (
            <Input
              prefix={<Search size={16} className="stroke-text-secondary" />}
              value={inputValue}
              className="w-[300px] bg-transparent"
              inputClassname="!placeholder:text-muted-foreground"
              placeholder={`Search for ${activeTab === "tokens" ? "token" : "protocol"}`}
              onChange={(e) => setInputValue(e.target.value)}
            />
          )}
        </div>

        <FiltersDialog
          tokensState={[selectedTokens, setSelectedTokens]}
          protocolsState={[selectedProtocols, setSelectedProtocols]}
        />
      </div>

      <TableWrapper>
        <table>
          <TableHeader>
            {table.getHeaderGroups().map((headerGroup) => (
              <HeaderTableRow key={headerGroup.id}>
                {headerGroup.headers.map((header) => (
                  <TableHead
                    key={header.id}
                    header={header}
                    className={cn("flex-1", {
                      ["justify-end"]:
                        header.id === "Long Volume" ||
                        header.id === "Short Volume" ||
                        header.id === "Open Interest" ||
                        header.id === "Avg. Funding Rate",
                    })}
                  />
                ))}
              </HeaderTableRow>
            ))}
          </TableHeader>
        </table>

        <Table>
          <TableBody>
            {table.getRowModel().rows.length ? (
              table.getRowModel().rows.map((row) => (
                <TableRow key={row.id} onClick={(e) => handleRowClick(e, row.original)}>
                  {row.getVisibleCells().map((cell) => (
                    <TableCell
                      key={cell.id}
                      className={cn("flex-1", {
                        ["justify-end"]:
                          cell.column.id === "Long Volume" ||
                          cell.column.id === "Short Volume" ||
                          cell.column.id === "Open Interest" ||
                          cell.column.id === "Avg. Funding Rate",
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
      </TableWrapper>

      {selectedRow && (
        <MarketsSheet data={selectedRow} isOpen={isDialogOpen} onClose={handleDialogClose} />
      )}
    </>
  )
}

export default MarketsTable
