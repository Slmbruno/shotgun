"use client"

import React, { useCallback, useMemo, useState } from "react"
import { useRouter } from "next/navigation"
import { flexRender, getCoreRowModel, useReactTable } from "@tanstack/react-table"
import { Search } from "lucide-react"

import { useColumnVisibility } from "~/hooks"

import useWalletDataClient from "~/app/trade/spot/_components/useWalletData"
import { Input, Skeleton } from "~/components/ui"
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
  TableWrapper,
} from "~/components/ui/Table"

import { Wallet } from "@shotgun/types/account"
import { ChainKeys } from "@shotgun/types/chains"
import { cn } from "@shotgun/utils"
import { useAccountStore } from "@shotgun/zustand"

import { useIsDesktop } from "~/context/ScreenWidthProvider"
import { columns } from "./columns"

const WalletsTable = () => {
  const [search, setSearch] = useState("")

  const router = useRouter()
  const isDesktop = useIsDesktop()

  const primaryWallet = useAccountStore((s) => s.primaryWallet)

  const { columnVisibility, setColumnVisibility } = useColumnVisibility(
    useCallback(
      () => ({
        Size: !isDesktop,
        Traders: isDesktop,
        Volume: isDesktop,
      }),
      [isDesktop]
    )
  )

  const { wallets, isLoadingWallets } = useWalletDataClient()

  const data = useMemo(() => {
    if (isLoadingWallets) {
      return Array(10).fill({}) as Wallet[]
    }
    const filteredWallets = wallets.filter(
      (wallet) =>
        wallet.address.toLowerCase().includes(search.toLowerCase()) ||
        wallet.wallet_name.toLowerCase().includes(search.toLowerCase())
    )

    const sortedWallets = filteredWallets.sort((a, b) => {
      if (a.chain === ChainKeys.HYPERLIQUID) return 1
      if (b.chain === ChainKeys.HYPERLIQUID) return -1

      return 0
    })

    return sortedWallets
  }, [isLoadingWallets, wallets, search])

  const columnsData = useMemo(
    () =>
      isLoadingWallets
        ? columns.map((col) => ({ ...col, cell: () => <Skeleton className="h-4 w-full" /> }))
        : columns,
    [isLoadingWallets]
  )

  const table = useReactTable({
    data,
    columns: columnsData,
    state: { columnVisibility },
    getCoreRowModel: getCoreRowModel(),
    onColumnVisibilityChange: setColumnVisibility,
    manualPagination: true,
  })

  const handleRowClick = (wallet: Wallet) => {
    return () => {
      router.push(
        `/portfolio?wallet=${wallet.address}&traderType=${wallet.chain === ChainKeys.HYPERLIQUID ? "Perps" : "Spot"}`
      )
    }
  }

  return (
    <TableWrapper>
      <div className="flex w-full justify-between border-b">
        <Input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          prefix={<Search size={16} />}
          inputClassname="placeholder:text-foreground-tertiary"
          placeholder="Search by Address or Wallet Name"
          className="w-[300px] border-none"
        />
      </div>

      <Table>
        <TableHeader>
          {table.getHeaderGroups().map((headerGroup) => (
            <TableHeaderRow key={headerGroup.id}>
              {headerGroup.headers.map((header) => (
                <TableHead
                  key={header.id}
                  header={header}
                  className={cn(header.id === "Checkbox" ? "w-12" : "flex-1", {
                    ["justify-end"]: header.id === "Actions",
                  })}
                />
              ))}
            </TableHeaderRow>
          ))}
        </TableHeader>
        <TableBodyWrapper>
          <TableBody>
            <TableBodyContent>
              {table.getRowModel().rows.length ? (
                table.getRowModel().rows.map((row) => (
                  <TableBodyRow
                    key={row.id}
                    onClick={handleRowClick(row.original)}
                    className={cn("group cursor-pointer", {
                      "from-primary/[0.02] to-primary/10 bg-gradient-to-r":
                        primaryWallet === row.original.address,
                    })}
                  >
                    {row.getVisibleCells().map((cell) => (
                      <TableCell
                        key={cell.id}
                        className={cn(cell.column.id === "Checkbox" ? "w-12" : "flex-1", {
                          ["justify-end"]: cell.column.id === "Actions",
                        })}
                      >
                        {flexRender(cell.column.columnDef.cell, cell.getContext())}
                      </TableCell>
                    ))}
                  </TableBodyRow>
                ))
              ) : (
                <TableFallback />
              )}
            </TableBodyContent>
          </TableBody>
        </TableBodyWrapper>
      </Table>
    </TableWrapper>
  )
}

export default WalletsTable
