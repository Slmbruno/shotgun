"use client"

import React, { useCallback, useMemo } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { flexRender, getCoreRowModel, useReactTable } from "@tanstack/react-table"
import { parseAsInteger, parseAsStringLiteral, useQueryStates } from "nuqs"

import { SpotWalletData } from "../../_hooks/useSpotWalletData"
import { AggregatedSpotWalletData } from "~/app/portfolio/_hooks/useAggregatedPortfolioData"
import { useColumnVisibility } from "~/hooks"

import { PortfolioHoldings } from "~/app/trade/spot/_components/YourHoldingsTable"
import { columns } from "~/app/trade/spot/_components/YourHoldingsTable/columns"
import { isStablecoin } from "~/app/trade/spot/_components/YourHoldingsTable/utils"
import { Button, Skeleton } from "~/components/ui"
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
import { cn } from "@shotgun/utils"

import { useIsDesktop } from "~/context/ScreenWidthProvider"
import { env } from "~/env"

const getClassName = (id: string) =>
  cn(id === "id" ? "w-14" : "min-w-36 flex-1", {
    "justify-end": id === "buy-actions" || id === "sell-actions",
  })

const sortBy = "Holdings"

type TokenHoldingsTableProps = {
  walletData: SpotWalletData | AggregatedSpotWalletData | null
  userHoldings?: boolean
  search: string
}

const TokenHoldingsTable = ({ walletData, userHoldings, search }: TokenHoldingsTableProps) => {
  const [{ page, pageSize, sortDir }, setParams] = useQueryStates({
    page: parseAsInteger.withDefault(0),
    pageSize: parseAsInteger.withDefault(20),
    sortDir: parseAsStringLiteral(Object.values(SortDir)).withDefault(SortDir.DESC),
  })

  const router = useRouter()
  const isDesktop = useIsDesktop()

  const { columnVisibility, setColumnVisibility } = useColumnVisibility(
    useCallback(
      () => ({
        id: userHoldings ?? false,
        "sell-actions": userHoldings ?? false,
        "buy-actions": !userHoldings,
      }),
      [userHoldings]
    )
  )

  const data = useMemo(() => {
    if (walletData?.isLoading) return Array(20).fill({}) as PortfolioHoldings[]

    if (!walletData?.data?.tokenHoldings) return []

    const sortedHoldings = [...walletData.data.tokenHoldings]
      .sort((a, b) => {
        const aBalance = a.balanceValue || 0
        const bBalance = b.balanceValue || 0

        if (aBalance === bBalance) {
          return a.token_address.localeCompare(b.token_address)
        }

        return sortDir === SortDir.ASC ? aBalance - bBalance : bBalance - aBalance
      })
      .filter(
        (holding) =>
          !isStablecoin(holding.token_address) &&
          (holding.token_address.toLowerCase().includes(search.toLowerCase()) ||
            holding.token?.name?.toLowerCase().includes(search.toLowerCase()) ||
            holding.token?.symbol.toLowerCase().includes(search.toLowerCase()))
      )

    return sortedHoldings.slice(page * pageSize, (page + 1) * pageSize)
  }, [walletData?.data?.tokenHoldings, walletData?.isLoading, sortDir, page, pageSize, search])

  const getTokensLabel = (length: number) => {
    return length === 500 ? "Tokens found (Capped at 500)" : "Tokens Found"
  }

  const columnsData = useMemo(() => {
    if (walletData?.isLoading) {
      return columns.map((col) => ({ ...col, cell: () => <Skeleton className="h-10 w-full" /> }))
    }

    return columns
  }, [walletData?.isLoading])

  const table = useReactTable({
    data,
    columns: columnsData,
    state: { columnVisibility },
    onColumnVisibilityChange: setColumnVisibility,
    getCoreRowModel: getCoreRowModel(),
    debugTable: env.NEXT_PUBLIC_DEV_ENV === "true",
    manualPagination: true,
  })

  const rows = table.getRowModel().rows

  const onHeaderClick = useCallback(
    (headerName: string) => {
      let newSortDir = SortDir.DESC

      if (sortBy === headerName) {
        if (sortDir === SortDir.ASC) {
          newSortDir = SortDir.DESC
        }

        if (sortDir === SortDir.DESC) {
          newSortDir = SortDir.ASC
        }
      }

      void setParams({ page, pageSize, sortDir: newSortDir })
    },
    [page, pageSize, sortDir, setParams]
  )

  const handleRowClick = (row: PortfolioHoldings, event: React.MouseEvent) => {
    if (walletData?.isLoading) return

    const isCtrlClick = event.ctrlKey || event.metaKey
    const isMouseMiddleClick = event.button === 1

    const url = `/trade/spot?token=${row.token_address}`

    if (isCtrlClick || isMouseMiddleClick) {
      window.open(url, "_blank")
    } else {
      router.push(url)
    }
  }

  if (isDesktop)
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
                <TableRow
                  key={row.id}
                  className="group even:bg-border-subtle/20 border-none!"
                  onClick={(e) => handleRowClick(row.original, e)}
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
        <TableFooter
          page={page}
          pageSize={pageSize}
          label={getTokensLabel(walletData?.data?.tokenHoldings.length || 0)}
          isLoading={false}
          total={walletData?.data?.tokenHoldings.length}
          hasData={Boolean(walletData?.data?.tokenHoldings)}
          setParams={setParams}
        />
      </>
    )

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
              <TableRow
                key={row.id}
                /*  onClick={(e) => handleRowClick(e, row.original)} */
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
      <TableFooter
        page={page}
        pageSize={pageSize}
        label={getTokensLabel(walletData?.data?.tokenHoldings.length || 0)}
        isLoading={false}
        total={walletData?.data?.tokenHoldings.length}
        hasData={Boolean(walletData?.data?.tokenHoldings)}
        setParams={setParams}
      />
    </>
  )
}

export default TokenHoldingsTable
