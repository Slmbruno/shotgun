"use client"

import React, { useCallback, useMemo } from "react"
import { useRouter } from "next/navigation"
import { flexRender, getCoreRowModel, useReactTable } from "@tanstack/react-table"
import { parseAsInteger, parseAsStringLiteral, useQueryStates } from "nuqs"

import { SpotWalletData } from "../../_hooks/useSpotWalletData"
import { useGetMultipleTokensMetadata } from "@shotgun/hooks/spot"
import { useColumnVisibility } from "~/hooks"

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
import { cn } from "@shotgun/utils"

import { PortfolioTokenConverted } from "~/app/portfolio/spot/page"
import { solanaApiBaseUrl } from "~/constants"
import { useIsDesktop } from "~/context/ScreenWidthProvider"
import { env } from "~/env"
import { columns } from "./columns"

const getClassName = (id: string) =>
  cn("min-w-36 flex-1", {
    "sticky left-0 z-20": id === "Token",
  })

const sortBy = "Holdings"

type TokenPerformanceTableProps = {
  walletData: SpotWalletData | null
}

const TokenPerformanceTable = ({ walletData }: TokenPerformanceTableProps) => {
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
        Actions: env.NEXT_PUBLIC_QA_TESTING === "true",
        Holdings: true,
      }),
      []
    )
  )

  const tableData = useMemo(() => {
    if (!walletData?.data?.allTokens) return []

    const sortedTokens = [...walletData.data.allTokens].sort((a, b) => {
      const aBalance = a.balanceValue ? a.balanceValue : a.holding
      const bBalance = b.balanceValue ? b.balanceValue : b.holding

      if (aBalance === bBalance) {
        return a.address.localeCompare(b.address)
      }

      return sortDir === SortDir.ASC ? aBalance - bBalance : bBalance - aBalance
    })

    return sortedTokens.slice(page * pageSize, (page + 1) * pageSize)
  }, [walletData?.data?.allTokens, sortDir, page, pageSize])

  const { data: tokensMetadata } = useGetMultipleTokensMetadata(
    solanaApiBaseUrl,
    Array.from(new Set(tableData.map((token) => token.address)))
  )
  console.log("tokensMetadata", tokensMetadata)

  const data = useMemo(() => {
    if (walletData?.isLoading) {
      return Array(20).fill({}) as PortfolioTokenConverted[]
    }

    return tableData.map((token) => ({
      ...token,
      token: {
        ...token.token,
        name: tokensMetadata[token.address]?.name ?? token.token?.name ?? "",
        symbol: tokensMetadata[token.address]?.denom ?? token.token?.symbol ?? "",
        image: tokensMetadata[token.address]?.image ?? token.token?.image ?? "",
        "name:": tokensMetadata[token.address]?.name ?? token.token?.name ?? "",
      },
    }))
  }, [tableData, tokensMetadata, walletData?.isLoading])

  const columnsData = useMemo(() => {
    if (walletData?.isLoading)
      return columns.map((col) => ({ ...col, cell: () => <Skeleton className="h-10 w-full" /> }))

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

  const handleRowClick = (row: PortfolioTokenConverted, event: React.MouseEvent) => {
    if (walletData?.isLoading) return

    const isCtrlClick = event.ctrlKey || event.metaKey
    const isMouseMiddleClick = event.button === 1

    const url = `/trade/spot?token=${row.address}`

    if (isCtrlClick || isMouseMiddleClick) {
      window.open(url, "_blank")
    } else {
      router.push(url)
    }
  }

  if (isDesktop)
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
                <TableRow key={row.id} onClick={(e) => handleRowClick(row.original, e)}>
                  {row.getVisibleCells().map((cell) => (
                    <TableCell key={cell.id} className={getClassName(cell.column.id)}>
                      {flexRender(cell.column.columnDef.cell, cell.getContext())}
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : (
              <TableFallback text="No Tokens Found" colSpan={columns.length} />
            )}
          </TableBody>
        </Table>
        <TableFooter
          page={page}
          pageSize={pageSize}
          label="Tokens found"
          isLoading={false}
          total={walletData?.data?.allTokens.length}
          hasData={Boolean(walletData?.data?.allTokens)}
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
              <TableRow key={row.id}>
                {row.getVisibleCells().map((cell) => (
                  <TableCell key={cell.id} className={getClassName(cell.column.id)}>
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </TableCell>
                ))}
              </TableRow>
            ))
          ) : (
            <TableFallback text="No Tokens Found" colSpan={columns.length} />
          )}
        </TableBody>
      </Table>
      <TableFooter
        page={page}
        pageSize={pageSize}
        label="Tokens found"
        isLoading={false}
        total={walletData?.data?.allTokens.length}
        hasData={Boolean(walletData?.data?.allTokens)}
        setParams={setParams}
      />
    </>
  )
}

export default TokenPerformanceTable
