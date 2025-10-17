import { useEffect, useMemo, useState } from "react"
import Link from "next/link"
import { flexRender, getCoreRowModel, useReactTable } from "@tanstack/react-table"

import useSpotWalletData from "~/app/traders/spot/[address]/_hooks/useSpotWalletData"

import { PortfolioHoldings } from "~/app/trade/spot/_components/YourHoldingsTable"
import { Button, Skeleton } from "~/components/ui"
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

import { SortDir } from "@shotgun/types"
import { MAX_BURN_USD_AMOUNT } from "@shotgun/types/solana"
import { cn } from "@shotgun/utils"

import { useIsDesktop } from "~/context/ScreenWidthProvider"
import { isStablecoin } from "../YourHoldingsTable/utils"
import { columns } from "./colums"

const sortBy = "Holdings"

type BurnDialogTableProps = {
  tokenAddress: string
  walletAddresses: string[]
  onSelectionChange?: (selected: { wallet: string; tokenAddresses: string[] }[]) => void
}

const getClassName = (id: string) =>
  cn(id !== "select" && id !== "Icon" ? "flex-1" : "w-12", {
    "sticky left-0 z-30 w-28 pr-2": id === "select",
    "sticky left-28 z-20 min-w-36 flex-1": id === "Token",
    "justify-end": id === "buy-actions" || id === "sell-actions",
  })

const BurnDialogTable = ({
  tokenAddress,
  walletAddresses,
  onSelectionChange,
}: BurnDialogTableProps) => {
  const [rowSelection, setRowSelection] = useState<Record<string, boolean>>({})

  const isDesktop = useIsDesktop()

  const walletData = useSpotWalletData(walletAddresses)

  const data = useMemo<PortfolioHoldings[]>(() => {
    if (walletData?.isLoading) {
      return Array(20).fill({}) as PortfolioHoldings[]
    }

    if (!walletData?.data?.tokenHoldings) return []

    const filtered = walletData.data.tokenHoldings.filter(
      (t) => !isStablecoin(t.token_address) && t.balance > 0 && t.balanceValue < MAX_BURN_USD_AMOUNT
    )

    const sorted = filtered.sort((a, b) => {
      const aBalance = a.balanceValue || 0
      const bBalance = b.balanceValue || 0

      if (aBalance === bBalance) {
        return a.token_address.localeCompare(b.token_address)
      }

      return bBalance - aBalance
    })

    return sorted
  }, [walletData?.data?.tokenHoldings, walletData?.isLoading])

  const columnsData = useMemo(() => {
    if (walletData?.isLoading) {
      return columns.map((col) => ({ ...col, cell: () => <Skeleton className="h-10 w-full" /> }))
    }

    return columns
  }, [walletData?.isLoading])

  const table = useReactTable({
    data,
    columns: columnsData,
    getCoreRowModel: getCoreRowModel(),
    state: { rowSelection },
    onRowSelectionChange: setRowSelection,
    getRowId: (row, index) =>
      row.token_address && row.wallet_address
        ? `${row.token_address}-${Array.isArray(row.wallet_address) ? row.wallet_address.join(",") : row.wallet_address}`
        : `loading-${index}`,
    meta: { isLoading: !!walletData?.isLoading },
    enableRowSelection: true,
  })

  const selectedData = useMemo(() => {
    const walletTokenMap: Record<string, string[]> = {}

    Object.keys(rowSelection).forEach((key) => {
      const [tokenAddress, walletAddress] = key.split("-")

      if (!walletAddress || !tokenAddress) return

      if (!walletTokenMap[walletAddress]) {
        walletTokenMap[walletAddress] = []
      }

      if (!walletTokenMap[walletAddress].includes(tokenAddress)) {
        walletTokenMap[walletAddress].push(tokenAddress)
      }
    })

    return Object.entries(walletTokenMap).map(([wallet, tokenAddresses]) => ({
      wallet,
      tokenAddresses,
    }))
  }, [rowSelection])

  // Set initial selection for the specified tokenAddress
  useEffect(() => {
    if (tokenAddress && data.length > 0 && !walletData?.isLoading) {
      const initialSelection: Record<string, boolean> = {}

      data.forEach((row) => {
        if (row.token_address === tokenAddress) {
          const rowId = `${row.token_address}-${Array.isArray(row.wallet_address) ? row.wallet_address.join(",") : row.wallet_address}`
          initialSelection[rowId] = true
        }
      })

      if (Object.keys(initialSelection).length > 0) {
        setRowSelection(initialSelection)
      }
    }
  }, [tokenAddress, data, walletData?.isLoading])

  useEffect(() => {
    onSelectionChange?.(selectedData)
  }, [selectedData, onSelectionChange])

  const rows = table.getRowModel().rows

  if (isDesktop) {
    return (
      <>
        <table>
          <TableHeader>
            {table.getHeaderGroups().map((headerGroup) => (
              <HeaderTableRow key={headerGroup.id}>
                {headerGroup.headers.map((header) => (
                  <TableHead
                    key={header.id}
                    header={header}
                    sortBy={sortBy}
                    sortDir={SortDir.DESC}
                    className={getClassName(header.id)}
                  />
                ))}
              </HeaderTableRow>
            ))}
          </TableHeader>
        </table>

        <Table>
          <TableBody>
            {rows.length > 0 ? (
              rows.map((row) => (
                <TableRow
                  key={row.id}
                  className="group even:bg-border-subtle/20 cursor-auto! border-none!"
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
                text="You have no active positions"
                colSpan={columns.length}
                node={
                  <Button asChild>
                    <Link href="/top-movers" className="text-black!">
                      Start Trading Now
                    </Link>
                  </Button>
                }
              />
            )}
          </TableBody>
        </Table>
      </>
    )
  }

  return (
    <>
      <Table>
        <TableHeader>
          {table.getHeaderGroups().map((headerGroup) => (
            <HeaderTableRow key={headerGroup.id}>
              {headerGroup.headers.map((header) => (
                <TableHead
                  key={header.id}
                  header={header}
                  sortBy={sortBy}
                  sortDir={SortDir.DESC}
                  className={getClassName(header.id)}
                />
              ))}
            </HeaderTableRow>
          ))}
        </TableHeader>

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
            <TableFallback
              text="You have no active positions"
              colSpan={columns.length}
              node={
                <Button asChild>
                  <Link href="/top-movers" className="text-black!">
                    Start Trading Now
                  </Link>
                </Button>
              }
            />
          )}
        </TableBody>
      </Table>
    </>
  )
}

export default BurnDialogTable
