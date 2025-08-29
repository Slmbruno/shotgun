"use client"

import React, { useMemo } from "react"
import { useRouter } from "next/navigation"
import { flexRender, getCoreRowModel, useReactTable } from "@tanstack/react-table"

import { useBatchPortfolioQuery } from "@shotgun/hooks/portfolio"

import { PortfolioTokenConverted } from "~/app/portfolio/_components/SpotPortfolio"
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

import { PulsarTokenMetadata } from "@shotgun/types/pulsar"
import { SOL_ADDRESS, USDC_SOL_ADDRESS, WSOL_ADDRESS } from "@shotgun/types/solana"
import { cn } from "@shotgun/utils"
import { useAccountStore } from "@shotgun/zustand"

import { solanaApiBaseUrl } from "~/constants"
import useWalletDataClient from "../useWalletData"
import { columns } from "./columns"

const getClassName = (id: string) =>
  cn(id === "id" ? "w-12" : id !== "Asset" ? "flex-[0.5]" : "min-w-46 flex-1", {
    "justify-end": id === "Actions",
    "shrink-0": id === "Asset",
  })

export type PortfolioHoldings =
  | PortfolioTokenConverted
  | {
      wallet_address: string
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

  const { data: portfolioData, isLoading: isLoadingPortfolio } = useBatchPortfolioQuery(
    solanaApiBaseUrl,
    activeWallets
  )
  const { walletBalances, isLoadingBalances: isLoading } = useWalletDataClient()

  const { tableData, hasHoldings } = useMemo(() => {
    if (!portfolioData?.wallets) return { tableData: [], hasHoldings: false }

    const temp: PortfolioHoldings[] = []

    //todo: duplicated  logic
    Object.entries(walletBalances ?? {}).forEach(([walletAddress, tokenBalances]) => {
      if (!activeWallets.includes(walletAddress)) return

      Object.entries(tokenBalances).forEach(([tokenAddress, pulsarData]) => {
        if (
          tokenAddress === SOL_ADDRESS ||
          tokenAddress === USDC_SOL_ADDRESS ||
          tokenAddress === WSOL_ADDRESS
        )
          return

        const token = portfolioData.wallets[walletAddress]?.tokens[tokenAddress]

        if (!token) {
          temp.push({
            wallet_address: walletAddress,
            token_address: tokenAddress,
            token: pulsarData.metadata!,
            price: pulsarData.price || 0,
            decimals: pulsarData.decimals || 0,
            balance: Number(pulsarData.balance),
            balanceValue: Number(pulsarData.balance) * (pulsarData.price || 0),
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

    return {
      tableData: temp
        .filter((entry) => entry.balanceValue && (!hideLowHoldings || entry.balanceValue > 0.1))
        .sort((a, b) => b.balanceValue - a.balanceValue),
      hasHoldings:
        temp.length === activeWallets.length &&
        temp.every((entry) => entry.token_address === SOL_ADDRESS && entry.balanceValue === 0),
    }
  }, [activeWallets, portfolioData?.wallets, walletBalances, hideLowHoldings])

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

  const table = useReactTable({
    data,
    columns: columnsData,
    getCoreRowModel: getCoreRowModel(),
    manualPagination: true,
  })

  const handleMouseUp = (event: React.MouseEvent, row: PortfolioHoldings) => {
    if (event.button === 1) {
      window.open(`/trade/spot?token=${row.token_address}`, "_blank")
    }
  }

  const handleRowClick = (event: React.MouseEvent, row: PortfolioHoldings) => {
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
                className="even:bg-border-subtle/20 border-none!"
              >
                {row.getVisibleCells().map((cell) => (
                  <TableCell key={cell.id} className={getClassName(cell.column.id)}>
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </TableCell>
                ))}
              </TableRow>
            ))
          ) : (
            <TableFallback
              text={hasHoldings ? "The selected wallets have no balances" : "No balances found"}
              colSpan={columns.length}
            />
          )}
        </TableBody>
      </Table>
    </>
  )
}

export default YourHoldingsTable
