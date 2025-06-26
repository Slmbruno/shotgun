"use client"

import React, { useMemo } from "react"
import { flexRender, getCoreRowModel, useReactTable } from "@tanstack/react-table"

import { useBatchPortfolioQuery } from "@shotgun/hooks/portfolio"
import { useGetBatchSolanaWalletTokenBalancesQuery } from "node_modules/@shotgun/hooks/src/pulsar/useGetSolanaWalletTokenBalancesQuery"

import { Skeleton } from "~/components/ui"
import {
  HeaderTableRow,
  Table,
  TableBody,
  TableCell,
  TableFallback,
  TableHead,
  TableHeader,
  TableRow,
} from "~/components/ui/Table"

import { cn } from "@shotgun/utils"
import { useAccountStore } from "@shotgun/zustand"

import { PortfolioTokenConverted } from "~/app/portfolio/spot/page"
import { solanaApiBaseUrl } from "~/constants"
import { env } from "~/env"
import { columns } from "./columns"

const getClassName = (id: string) =>
  cn("min-w-36 flex-1", {
    "": id === "Asset",
  })

const YourHoldingsTable = () => {
  const activeWallets = useAccountStore((s) => s.activeWallets)

  const { data: portfolioData, isLoading: isLoadingPortfolio } = useBatchPortfolioQuery(
    solanaApiBaseUrl,
    activeWallets
  )
  const { data: walletBalances, pending: isLoading } = useGetBatchSolanaWalletTokenBalancesQuery(
    env.NEXT_PUBLIC_PULSAR_API_URL,
    {
      addresses: activeWallets,
      authToken: env.NEXT_PUBLIC_DEV_ENV ? env.NEXT_PUBLIC_PULSAR_AUTH_TOKEN! : null,
    }
  )
  const tableData = useMemo(() => {
    if (!portfolioData?.wallets) return []

    const temp: PortfolioTokenConverted[] = []

    Object.entries(portfolioData.wallets).forEach(([address, portfolio]) => {
      Object.entries(portfolio.tokens).forEach(([tokenAddress, token]) => {
        const pulsarData = walletBalances[address]?.[tokenAddress]

        if (!pulsarData) {
          temp.push({
            ...token,
            address,
            token: undefined,
            price: undefined,
            balance: undefined,
            balanceValue: undefined,
          })

          return
        }

        temp.push({
          ...token,
          address,
          token: pulsarData.metadata,
          price: pulsarData.price,
          balance: Number(pulsarData.balance),
          balanceValue: Number(pulsarData.balance) * (pulsarData.price || 0),
        })
      })
    })

    return temp
      .filter((entry) => entry.balanceValue)
      .sort((a, b) => (b.balanceValue ?? 0) - (a.balanceValue ?? 0))
  }, [portfolioData?.wallets, walletBalances])

  const data = useMemo(() => {
    if (isLoading || isLoadingPortfolio) {
      return Array(10).fill({}) as PortfolioTokenConverted[]
    }

    return tableData
  }, [isLoadingPortfolio, tableData, isLoading])

  const columnsData = useMemo(
    () =>
      isLoading || isLoadingPortfolio
        ? columns.map((col) => ({ ...col, cell: () => <Skeleton className="h-5 w-full" /> }))
        : columns,
    [isLoading, isLoadingPortfolio]
  )

  const table = useReactTable<PortfolioTokenConverted>({
    data,
    columns: columnsData,
    getCoreRowModel: getCoreRowModel(),
    debugTable: true,
    manualPagination: true,
  })

  const rows = table.getRowModel().rows

  const renderTableHeader = () => (
    <TableHeader>
      {table.getHeaderGroups().map((headerGroup) => (
        <HeaderTableRow key={headerGroup.id}>
          {headerGroup.headers.map((header) => (
            <TableHead key={header.id} header={header} className={getClassName(header.id)} />
          ))}
        </HeaderTableRow>
      ))}
    </TableHeader>
  )

  const renderTableBody = () => (
    <TableBody>
      {rows.length > 0 ? (
        rows.map((row) => (
          <TableRow key={row.id}>
            {row.getVisibleCells().map((cell) => (
              <TableCell key={cell.id} className={getClassName(cell.column.id)}>
                {flexRender(cell.column.columnDef.cell, cell.getContext())}
              </TableCell>
            ))}
          </TableRow>
        ))
      ) : (
        <TableFallback text="No Holdings Detected" colSpan={columns.length} />
      )}
    </TableBody>
  )

  return (
    <>
      <table>{renderTableHeader()}</table>
      <Table>{renderTableBody()}</Table>
    </>
  )
}

export default YourHoldingsTable
