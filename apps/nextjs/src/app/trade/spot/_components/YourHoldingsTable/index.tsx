"use client"

import React, { useCallback, useMemo } from "react"
import { useRouter } from "next/navigation"
import { flexRender, getCoreRowModel, useReactTable } from "@tanstack/react-table"

import useAggregatedPortfolioData from "~/app/portfolio/_hooks/useAggregatedPortfolioData"
import { useColumnVisibility } from "~/hooks"

import { PortfolioTokenConverted } from "~/app/portfolio/_components/SpotPortfolio"
import { Skeleton } from "~/components/ui"
import {
  Table,
  TableBody,
  TableBodyContent,
  TableBodyRow,
  TableBodyWrapper,
  TableCell,
  TableFallback,
  TableHead,
  TableHeader,
  TableHeaderRow,
} from "~/components/ui/Table"

import { PulsarTokenMetadata } from "@shotgun/types/pulsar"
import { cn } from "@shotgun/utils"
import { useAccountStore } from "@shotgun/zustand"

import { useWalletBalancesStore } from "../useWalletBalancesStore"
import { columns } from "./columns"

const getClassName = (id: string) =>
  cn(
    id === "id"
      ? "w-14"
      : id !== "Asset" && id !== "sell-actions" && id !== "buy-actions"
        ? "flex-[0.5]"
        : "min-w-46 flex-1",
    {
      "justify-center": id === "id",
      "justify-end": id === "Actions" || id === "sell-actions" || id === "buy-actions",
      "shrink-0": id === "Asset",
    }
  )

export type PortfolioHoldings =
  | PortfolioTokenConverted
  | {
      wallet_address: string | string[]
      token_address: string
      token: PulsarTokenMetadata
      price: number
      decimals: number
      balance: number
      balanceValue: number
    }

const YourHoldingsTable = ({ hideLowHoldings }: { hideLowHoldings: boolean }) => {
  const activeWallets = useAccountStore((s) => s.activeWallets)

  const router = useRouter()

  const aggregatedWalletData = useAggregatedPortfolioData(activeWallets)
  const isPortfolioLoading = useWalletBalancesStore((s) => s.isPortfolioLoading)

  const { tableData, hasHoldings } = useMemo(() => {
    return {
      tableData:
        aggregatedWalletData.data?.tokenHoldings
          .filter((entry) => entry.balance && (!hideLowHoldings || entry.balanceValue > 0.1))
          .sort((a, b) => b.balanceValue - a.balanceValue) ?? [],
      hasHoldings: aggregatedWalletData.data?.hasHoldings,
    }
  }, [
    aggregatedWalletData.data?.hasHoldings,
    aggregatedWalletData.data?.tokenHoldings,
    hideLowHoldings,
  ])

  const data = useMemo(() => {
    if (aggregatedWalletData.isLoading || isPortfolioLoading) {
      return Array(10).fill({}) as PortfolioTokenConverted[]
    }

    return tableData
  }, [aggregatedWalletData.isLoading, isPortfolioLoading, tableData])

  const columnsData = useMemo(
    () =>
      aggregatedWalletData.isLoading || isPortfolioLoading
        ? columns.map((col) => ({ ...col, cell: () => <Skeleton className="h-5 w-full" /> }))
        : columns,
    [aggregatedWalletData.isLoading, isPortfolioLoading]
  )

  const { columnVisibility, setColumnVisibility } = useColumnVisibility(
    useCallback(() => ({ "buy-actions": false }), [])
  )

  const table = useReactTable({
    data,
    columns: columnsData,
    state: { columnVisibility },
    getCoreRowModel: getCoreRowModel(),
    onColumnVisibilityChange: setColumnVisibility,
    manualPagination: true,
  })

  const handleMouseUp = (event: React.MouseEvent, row: PortfolioHoldings) => {
    if (event.button === 1) {
      window.open(`/trade/spot?token=${row.token_address}`, "_blank")
    }
  }

  const handleRowClick = (event: React.MouseEvent, row: PortfolioHoldings) => {
    if (aggregatedWalletData.isLoading) return

    const url = `/trade/spot?token=${row.token_address}`

    if (event.ctrlKey || event.metaKey) {
      window.open(url, "_blank")
    } else {
      router.push(url)
    }
  }

  return (
    <Table>
      <TableHeader>
        {table.getHeaderGroups().map((headerGroup) => (
          <TableHeaderRow key={headerGroup.id}>
            {headerGroup.headers.map((header) => (
              <TableHead key={header.id} header={header} className={getClassName(header.id)} />
            ))}
          </TableHeaderRow>
        ))}
      </TableHeader>

      <TableBodyWrapper>
        <TableBody>
          <TableBodyContent>
            {table.getRowModel().rows.length > 0 ? (
              table.getRowModel().rows.map((row) => (
                <TableBodyRow
                  key={row.id}
                  onMouseUp={(e) => handleMouseUp(e, row.original)}
                  onClick={(e) => handleRowClick(e, row.original)}
                  className="even:bg-border-subtle/20 border-none!"
                >
                  {row.getVisibleCells().map((cell) => (
                    <TableCell key={cell.id} className={getClassName(cell.column.id)}>
                      {flexRender(cell.column.columnDef.cell, cell.getContext())}
                    </TableCell>
                  ))}
                </TableBodyRow>
              ))
            ) : (
              <TableFallback
                text={hasHoldings ? "The selected wallets have no balances" : "No balances found"}
              />
            )}
          </TableBodyContent>
        </TableBody>
      </TableBodyWrapper>
    </Table>
  )
}

export default YourHoldingsTable
