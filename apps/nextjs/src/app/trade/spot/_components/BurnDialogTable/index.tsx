import { useCallback, useEffect, useMemo, useState } from "react"
import { flexRender, getCoreRowModel, useReactTable } from "@tanstack/react-table"
import { parseAsInteger, parseAsStringLiteral, useQueryStates } from "nuqs"

import { SpotWalletData } from "~/app/traders/spot/[address]/_hooks/useSpotWalletData"

import DepositDialog from "~/app/(account)/wallet-management/_components/DepositDialog"
import { PortfolioHoldings } from "~/app/trade/spot/_components/YourHoldingsTable"
import { Skeleton } from "~/components/ui"
import {
  HeaderTableRow,
  Table,
  TableBody,
  TableCell,
  TableFallback,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from "~/components/ui/Table"

import { SortDir } from "@shotgun/types"
import { MAX_BURN_USD_AMOUNT } from "@shotgun/types/solana"
import { cn } from "@shotgun/utils"

import { useIsDesktop } from "~/context/ScreenWidthProvider"
import { env } from "~/env"
import { columns } from "./colums"

const sortBy = "Holdings"

type BurnDialogTableProps = {
  tokenAddress: string
  walletAddress: string
  walletData: SpotWalletData | null
  onSelectionChange?: (selected: string[]) => void
}

const getClassName = (id: string) =>
  cn("flex-1", {
    "sticky left-0 z-30 w-28 max-w-28 min-w-28 pr-2": id === "select",
    "sticky left-28 z-20 min-w-36": id === "Token",
    "min-w-36": id !== "select",
    "justify-end": id === "buy-actions" || id === "sell-actions",
  })

const BurnDialogTable = ({
  tokenAddress,
  walletAddress,
  walletData,
  onSelectionChange,
}: BurnDialogTableProps) => {
  const [rowSelection, setRowSelection] = useState<Record<string, boolean>>(() =>
    tokenAddress ? { [tokenAddress]: true } : {}
  )

  const [{ page, pageSize, sortDir }, setParams] = useQueryStates({
    page: parseAsInteger.withDefault(0),
    pageSize: parseAsInteger.withDefault(20),
    sortDir: parseAsStringLiteral(Object.values(SortDir)).withDefault(SortDir.DESC),
  })

  const isDesktop = useIsDesktop()

  const data = useMemo<PortfolioHoldings[]>(() => {
    if (walletData?.isLoading) return Array(20).fill({}) as PortfolioHoldings[]
    if (!walletData?.data?.tokenHoldings) return []
    const filtered = walletData.data.tokenHoldings.filter(
      (t) => t.balanceValue && t.balanceValue > 0 && t.balanceValue < MAX_BURN_USD_AMOUNT
    )

    const sorted = filtered.sort((a, b) => {
      const aBalance = a.balanceValue || 0
      const bBalance = b.balanceValue || 0
      if (aBalance === bBalance) return a.token_address.localeCompare(b.token_address)
      return sortDir === SortDir.ASC ? aBalance - bBalance : bBalance - aBalance
    })

    return sorted.slice(page * pageSize, (page + 1) * pageSize)
  }, [walletData?.data?.tokenHoldings, walletData?.isLoading, sortDir, page, pageSize])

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
    getRowId: (row) => row.token_address,
    meta: { isLoading: !!walletData?.isLoading },
    debugTable: env.NEXT_PUBLIC_DEV_ENV === "true",
    manualPagination: true,
    enableRowSelection: true,
  })

  const selectedTokenAddresses = useMemo(() => Object.keys(rowSelection), [rowSelection])

  useEffect(() => {
    onSelectionChange?.(selectedTokenAddresses)
  }, [selectedTokenAddresses, onSelectionChange])

  const rows = table.getRowModel().rows

  const onHeaderClick = useCallback(
    (headerName: string) => {
      let newSortDir = SortDir.DESC
      if (sortBy === headerName) {
        if (sortDir === SortDir.ASC) newSortDir = SortDir.DESC
        else newSortDir = SortDir.ASC
      }
      void setParams({ page, pageSize, sortDir: newSortDir })
    },
    [page, pageSize, sortDir, setParams]
  )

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
                    onSortClick={() => onHeaderClick(header.id)}
                    sortDir={sortDir}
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
                <TableRow key={row.id} className="group even:bg-border-subtle/20 border-none!">
                  {row.getVisibleCells().map((cell) => (
                    <TableCell key={cell.id} className={getClassName(cell.column.id)}>
                      {flexRender(cell.column.columnDef.cell, cell.getContext())}
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : (
              <TableFallback
                text={
                  walletData?.data?.hasHoldings === false
                    ? "This wallet has no balances"
                    : "No balances found"
                }
                colSpan={columns.length}
                node={
                  walletData?.data?.hasHoldings === false ? (
                    <DepositDialog address={walletAddress} />
                  ) : null
                }
              />
            )}
          </TableBody>
        </Table>

        <TableFooter
          page={page}
          pageSize={pageSize}
          label="Tokens found"
          isLoading={false}
          total={rows.length}
          hasData={Boolean(walletData?.data?.tokenHoldings)}
          setParams={setParams}
        />
      </>
    )
  }

  // Mobile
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
                  onSortClick={() => onHeaderClick(header.id)}
                  sortDir={sortDir}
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
              text="This wallet has no balances"
              colSpan={columns.length}
              node={<DepositDialog address={walletAddress} />}
            />
          )}
        </TableBody>
      </Table>

      <TableFooter
        page={page}
        pageSize={pageSize}
        label="Tokens found"
        isLoading={false}
        total={walletData?.data?.tokenHoldings.length}
        hasData={Boolean(walletData?.data?.tokenHoldings)}
        setParams={setParams}
      />
    </>
  )
}

export default BurnDialogTable
