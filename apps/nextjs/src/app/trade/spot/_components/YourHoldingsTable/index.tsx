"use client"

import React, { useMemo } from "react"
import { useRouter } from "next/navigation"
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

  const router = useRouter()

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

    //todo: duplicated  logic
    Object.entries(portfolioData.wallets).forEach(([walletAddress, portfolio]) => {
      Object.entries(portfolio.tokens).forEach(([tokenAddress, token]) => {
        const pulsarData = walletBalances[walletAddress]?.[tokenAddress]

        if (!pulsarData) {
          temp.push({
            ...token,
            wallet_address: walletAddress,
            token_address: tokenAddress,
            token: undefined,
            price: null,
            decimals: token.decimals,
            balance: 0,
            balanceValue: 0,
            avgBuy: token.total_invested / token.buy_transactions,
            avgSell: token.total_sold / token.sell_transactions,
          })

          return
        }

        temp.push({
          ...token,
          wallet_address: walletAddress,
          token_address: tokenAddress,
          token: pulsarData.metadata,
          price: pulsarData.price,
          balance: Number(pulsarData.balance),
          balanceValue: Number(pulsarData.balance) * (pulsarData.price || 0),
          decimals: pulsarData.decimals,
          avgBuy: token.total_invested / token.buy_transactions,
          avgSell: token.total_sold / token.sell_transactions,
        })
      })
    })

    return temp
      .filter((entry) => entry.balanceValue)
      .sort((a, b) => b.balanceValue - a.balanceValue)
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

  const handleMouseUp = (event: React.MouseEvent, row: PortfolioTokenConverted) => {
    if (event.button === 1) {
      window.open(`/trade/spot?token=${row.token_address}`, "_blank")
    }
  }

  const handleRowClick = (event: React.MouseEvent, row: PortfolioTokenConverted) => {
    if (isLoading) return

    const url = `/trade/spot?token=${row.token_address}`

    if (event.ctrlKey || event.metaKey) {
      window.open(url, "_blank")
    } else {
      router.push(url)
    }
  }

  return (
    <>
      <table>
        <TableHeader>
          {table.getHeaderGroups().map((headerGroup) => (
            <HeaderTableRow key={headerGroup.id}>
              {headerGroup.headers.map((header) => (
                <TableHead key={header.id} header={header} className={getClassName(header.id)} />
              ))}
            </HeaderTableRow>
          ))}
        </TableHeader>
      </table>
      <Table>
        <TableBody>
          {table.getRowModel().rows.length > 0 ? (
            table.getRowModel().rows.map((row) => (
              <TableRow
                key={row.id}
                onMouseUp={(e) => handleMouseUp(e, row.original)}
                onClick={(e) => handleRowClick(e, row.original)}
              >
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
      </Table>
    </>
  )
}

export default YourHoldingsTable
