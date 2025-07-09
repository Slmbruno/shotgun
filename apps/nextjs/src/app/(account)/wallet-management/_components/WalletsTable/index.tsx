"use client"

import React, { useCallback, useMemo, useState } from "react"
import { flexRender, getCoreRowModel, useReactTable } from "@tanstack/react-table"
import { Search } from "lucide-react"
import useLocalStorageState from "use-local-storage-state"

import { useGetUserWalletsQuery } from "@shotgun/hooks/execution"
import { useColumnVisibility } from "~/hooks"

import { Checkbox, Input, Skeleton } from "~/components/ui"
import { Label } from "~/components/ui/Label"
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

import { Wallet } from "@shotgun/types/account"
import { ChainKeys } from "@shotgun/types/chains"
import { cn } from "@shotgun/utils"
import { useAccountStore } from "@shotgun/zustand"

import { executionApiBaseUrl } from "~/constants"
import { useIsDesktop } from "~/context/ScreenWidthProvider"
import { env } from "~/env"
import { columns } from "./columns"

const WalletsTable = () => {
  const [forceTestWallet, setForceTestWallet] = useLocalStorageState("force-test-wallet", {
    defaultValue: false,
  })
  const [search, setSearch] = useState("")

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

  const { data: spotWalletsData, isLoading } = useGetUserWalletsQuery(executionApiBaseUrl)

  const hyperliquidWalletAddress = useAccountStore((s) => s.profile?.wallet.address)

  const tableData = useMemo(() => {
    return [
      ...(spotWalletsData ?? []),
      {
        id: "hyperliquid-wallet",
        chain: ChainKeys.HYPERLIQUID,
        address: hyperliquidWalletAddress ?? "",
        wallet_name: "Hyperliquid Wallet",
      },
    ]
  }, [hyperliquidWalletAddress, spotWalletsData])

  //TODO => custom hook?
  const data = useMemo(() => {
    if (isLoading) {
      return Array(10).fill({}) as Wallet[]
    }

    return tableData.filter(
      (wallet) =>
        wallet.address.toLowerCase().includes(search.toLowerCase()) ||
        wallet.wallet_name.toLowerCase().includes(search.toLowerCase())
    )
  }, [isLoading, tableData, search])

  const columnsData = useMemo(
    () =>
      isLoading
        ? columns.map((col) => ({ ...col, cell: () => <Skeleton className="h-4 w-full" /> }))
        : columns,
    [isLoading]
  )

  const table = useReactTable<Wallet>({
    data,
    columns: columnsData,
    state: { columnVisibility },
    getCoreRowModel: getCoreRowModel(),
    onColumnVisibilityChange: setColumnVisibility,
    debugTable: true,
    manualPagination: true,
  })

  return (
    <TableWrapper>
      <div className="flex min-h-0 flex-1 flex-col">
        <div className="flex justify-between border-b">
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            prefix={<Search size={16} />}
            inputClassname="placeholder:text-muted-foreground"
            placeholder="Search by Address or Wallet Name"
            className="border-none"
          />

          {(env.NODE_ENV === "development" || env.NEXT_PUBLIC_DEV_ENV === "true") && (
            <div className="flex items-center gap-2 pr-2">
              <Label htmlFor="force-test" className="text-sm">
                Test wallet
              </Label>{" "}
              <Checkbox
                id="force-test"
                checked={forceTestWallet}
                onCheckedChange={(v) => setForceTestWallet(Boolean(v))}
              />
            </div>
          )}
        </div>

        <table>
          <TableHeader>
            {table.getHeaderGroups().map((headerGroup) => (
              <HeaderTableRow key={headerGroup.id}>
                {headerGroup.headers.map((header) => (
                  <TableHead
                    key={header.id}
                    header={header}
                    className={cn(header.id === "Checkbox" ? "w-12" : "flex-1", {
                      ["justify-end"]: header.id === "Actions",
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
                <TableRow
                  key={row.id}
                  className={cn({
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
                </TableRow>
              ))
            ) : (
              <TableFallback colSpan={columnsData.length} />
            )}
          </TableBody>
        </Table>
      </div>
    </TableWrapper>
  )
}

export default WalletsTable
