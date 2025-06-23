"use client"

import React, { useMemo } from "react"
import { flexRender, getCoreRowModel, useReactTable } from "@tanstack/react-table"

import { useBatchSpotPortfolioQuery } from "node_modules/@shotgun/hooks/src/portfolio/useSpotPortfolioQuery"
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

import { PortfolioToken } from "@shotgun/types/portfolio"
import { PulsarTokenData } from "@shotgun/types/pulsar"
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

  const { data: portfolioData, pending: isLoadingPortfolio } = useBatchSpotPortfolioQuery(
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

  const allPortfolioData = useMemo(() => {
    if (isLoadingPortfolio) return {}

    const tokenData: Record<string, PortfolioToken> = {}

    Object.entries(portfolioData).forEach(([_, portfolio]) => {
      if (!portfolio) return

      Object.entries(portfolio.tokens).forEach(([address, token]) => {
        const currentPosition = tokenData[address]

        if (!currentPosition) {
          tokenData[address] = token
        } else {
          tokenData[address] = {
            holding: token.holding + currentPosition.holding,
            held: token.held + currentPosition.held,
            sold: token.sold + currentPosition.sold,
            sold_usd: token.sold_usd + currentPosition.sold_usd,
            realized: token.realized + currentPosition.realized,
            unrealized: token.unrealized + currentPosition.unrealized,
            total: token.total + currentPosition.total,
            total_sold: token.total_sold + currentPosition.total_sold,
            total_invested: token.total_invested + currentPosition.total_invested,
            average_buy_amount: token.average_buy_amount + currentPosition.average_buy_amount, //TODO
            current_value: token.current_value + currentPosition.current_value,
            cost_basis: token.cost_basis + currentPosition.cost_basis, //TODO
            roi: token.roi + currentPosition.roi, //TODO
            unrealized_roi: token.unrealized_roi + currentPosition.unrealized_roi, //TODO
            first_buy_time:
              token.first_buy_time < currentPosition.first_buy_time
                ? token.first_buy_time
                : currentPosition.first_buy_time,
            last_buy_time:
              token.last_buy_time > currentPosition.last_buy_time
                ? token.last_buy_time
                : currentPosition.last_buy_time,
            last_sell_time:
              token.last_sell_time > currentPosition.last_sell_time
                ? token.last_sell_time
                : currentPosition.last_sell_time,
            last_trade_time:
              token.last_trade_time > currentPosition.last_trade_time
                ? token.last_trade_time
                : currentPosition.last_trade_time,
            buy_transactions: token.buy_transactions + currentPosition.buy_transactions,
            sell_transactions: token.sell_transactions + currentPosition.sell_transactions,
            total_transactions: token.total_transactions + currentPosition.total_transactions,
          }
        }
      })
    })

    return tokenData
  }, [isLoadingPortfolio, portfolioData])

  const allWalletBalances = useMemo(() => {
    const tokenData: Record<string, PulsarTokenData> = {}

    Object.entries(walletBalances).forEach(([_, tokens]) => {
      if (!tokens) return

      Object.entries(tokens).forEach(([address, token]) => {
        const currentPosition = tokenData[address]

        if (!currentPosition) {
          tokenData[address] = token
        } else {
          tokenData[address] = {
            ...tokenData[address],
            raw_balance: String(Number(currentPosition.raw_balance) + Number(token.raw_balance)),
            balance: String(Number(currentPosition.balance) + Number(token.balance)),
            decimals: token.decimals,
            metadata: token.metadata,
            price: token.price,
          }
        }
      })
    })
    return tokenData
  }, [walletBalances])

  const holdings = useMemo(() => {
    const tokenData = Object.entries(allPortfolioData)
      .map(([address, token]) => {
        const pulsarData = allWalletBalances[address]

        if (!pulsarData)
          return {
            ...token,
            address,
            token: undefined,
            price: undefined,
            balance: undefined,
            balanceValue: undefined,
          }

        return {
          ...token,
          address,
          token: pulsarData.metadata,
          price: pulsarData.price,
          balance: Number(pulsarData.balance),
          balanceValue: Number(pulsarData.balance) * (pulsarData.price || 0),
        }
      })
      .sort((a, b) => b.realized - a.realized)

    const holdings = tokenData
      .filter((t) => t.balanceValue && t.balanceValue > 0)
      .sort((a, b) => (b.balanceValue || 0) - (a.balanceValue || 0))

    return holdings
  }, [allPortfolioData, allWalletBalances])

  const data = useMemo(() => {
    if (isLoading || isLoadingPortfolio) {
      return Array(10).fill({}) as PortfolioTokenConverted[]
    }

    return holdings
  }, [holdings, isLoading, isLoadingPortfolio])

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
