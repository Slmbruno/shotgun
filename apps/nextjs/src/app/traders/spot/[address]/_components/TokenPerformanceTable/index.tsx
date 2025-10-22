"use client"

import React, { useCallback, useMemo } from "react"
import { useParams, usePathname, useRouter } from "next/navigation"
import { flexRender, getCoreRowModel, useReactTable } from "@tanstack/react-table"
import { parseAsInteger, parseAsStringLiteral, useQueryStates } from "nuqs"

import { SpotWalletData } from "../../_hooks/useSpotWalletData"
import { useGetMultipleTokensMetadata } from "@shotgun/hooks/spot"
import { AggregatedSpotWalletData } from "~/app/portfolio/_hooks/useAggregatedPortfolioData"
import { useColumnVisibility } from "~/hooks"

import { PortfolioTokenConverted } from "~/app/portfolio/_components/SpotPortfolio"
import useWalletDataClient from "~/app/trade/spot/_components/useWalletData"
import { PortfolioHoldings } from "~/app/trade/spot/_components/YourHoldingsTable"
import { columns } from "~/app/trade/spot/_components/YourHoldingsTable/columns"
import { Skeleton } from "~/components/ui"
import {
  Table,
  TableBody,
  TableBodyContent,
  TableBodyRow,
  TableBodyWrapper,
  TableCell,
  TableFallback,
  TableFooter,
  TableHead,
  TableHeader,
  TableHeaderRow,
} from "~/components/ui/Table"

import { SortDir } from "@shotgun/types"
import { cn } from "@shotgun/utils"

import { solanaApiBaseUrl } from "~/constants"
import { env } from "~/env"

const getClassName = (id: string) =>
  cn(id === "id" ? "w-14" : "min-w-36 flex-1", {
    "justify-end": id === "buy-actions" || id === "sell-actions",
  })

type TokenPerformanceTableProps = {
  walletData: SpotWalletData | AggregatedSpotWalletData | null
  search: string
}

const sortableKeys = [
  "holding",
  "balanceValue",
  "realized",
  "unrealized",
  "total_transactions",
  "avgBuy",
  "avgSell",
] as const satisfies readonly (keyof PortfolioTokenConverted)[]

const TokenPerformanceTable = ({ walletData, search }: TokenPerformanceTableProps) => {
  const [{ page, pageSize, sortDir, sortBy }, setParams] = useQueryStates({
    page: parseAsInteger.withDefault(0),
    pageSize: parseAsInteger.withDefault(20),
    sortBy: parseAsStringLiteral(sortableKeys).withDefault("realized"),
    sortDir: parseAsStringLiteral(Object.values(SortDir)).withDefault(SortDir.DESC),
  })

  const { address } = useParams()
  const { spotWallets } = useWalletDataClient()
  const router = useRouter()
  const pathname = usePathname()

  const { columnVisibility, setColumnVisibility } = useColumnVisibility(
    useCallback(() => {
      const isPortfolio = pathname.includes("portfolio")
      const isUserWallet = spotWallets.some((wallet) => wallet.address === address)

      return {
        Holdings: true,
        id: isPortfolio,
        "sell-actions": isPortfolio || isUserWallet,
        "buy-actions": !isPortfolio && !isUserWallet,
      }
    }, [address, pathname, spotWallets])
  )

  const tableData = useMemo(() => {
    if (!walletData?.data?.allTokens) return []

    const sortedTokens = [...walletData.data.allTokens]
      .sort((a, b) => {
        const aValue = Number(a[sortBy])
        const bValue = Number(b[sortBy])

        // Numeric comparison
        const numericComparison = sortDir === SortDir.ASC ? aValue - bValue : bValue - aValue

        // If values are equal, fallback to token address for consistent ordering
        if (numericComparison === 0) {
          return a.token_address.localeCompare(b.token_address)
        }

        return numericComparison
      })
      .filter((token) => {
        const searchLower = search.toLowerCase()

        if (!searchLower) return true

        return (
          token.token_address.toLowerCase() === searchLower ||
          (token.token?.name ?? "").toLowerCase().includes(searchLower) ||
          (token.token?.symbol ?? "").toLowerCase().includes(searchLower)
        )
      })

    return sortedTokens.slice(page * pageSize, (page + 1) * pageSize)
  }, [page, pageSize, sortBy, sortDir, walletData?.data?.allTokens, search])

  const { data: tokensMetadata } = useGetMultipleTokensMetadata(
    solanaApiBaseUrl,
    Array.from(new Set(tableData.map((token) => token.token_address)))
  )

  const data = useMemo(() => {
    if (walletData?.isLoading) {
      return Array(20).fill({}) as PortfolioHoldings[]
    }

    return tableData.map((token) => ({
      ...token,
      token: {
        ...token.token,
        name: tokensMetadata[token.token_address]?.name ?? token.token?.name ?? "",
        symbol: tokensMetadata[token.token_address]?.denom ?? token.token?.symbol ?? "",
        image: tokensMetadata[token.token_address]?.image ?? token.token?.image ?? "",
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

      void setParams({
        page: 0,
        sortBy: headerName as (typeof sortableKeys)[number],
        sortDir: newSortDir,
      })
    },
    [sortBy, setParams, sortDir]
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

  return (
    <>
      <Table hasFooter>
        <TableHeader>
          {table.getHeaderGroups().map((headerGroup) => (
            <TableHeaderRow key={headerGroup.id}>
              {headerGroup.headers.map((header) => (
                <TableHead
                  key={header.id}
                  header={header}
                  sortBy={sortBy}
                  sortDir={sortDir}
                  className={getClassName(header.id)}
                  onSortClick={() => onHeaderClick(header.id)}
                />
              ))}
            </TableHeaderRow>
          ))}
        </TableHeader>
        <TableBodyWrapper>
          <TableBody>
            <TableBodyContent>
              {rows.length > 0 ? (
                rows.map((row) => (
                  <TableBodyRow
                    key={row.id}
                    className="group even:bg-border-subtle/20 border-none!"
                    onClick={(e) => handleRowClick(row.original, e)}
                  >
                    {row.getVisibleCells().map((cell) => (
                      <TableCell key={cell.id} className={getClassName(cell.column.id)}>
                        {flexRender(cell.column.columnDef.cell, cell.getContext())}
                      </TableCell>
                    ))}
                  </TableBodyRow>
                ))
              ) : (
                <TableFallback text="No Tokens Found" />
              )}
            </TableBodyContent>
          </TableBody>
        </TableBodyWrapper>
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

  // return (
  //   <>
  //     <Table>
  //       <TableHeader>
  //         {table.getHeaderGroups().map((headerGroup) => (
  //           <TableHeaderRow key={headerGroup.id}>
  //             {headerGroup.headers.map((header) => (
  //               <TableHead
  //                 key={header.id}
  //                 header={header}
  //                 sortBy={sortBy}
  //                 onSortClick={() => onHeaderClick(header.id)}
  //                 sortDir={sortDir}
  //                 className={getClassName(header.id)}
  //               />
  //             ))}
  //           </TableHeaderRow>
  //         ))}
  //       </TableHeader>
  //       <TableBody>
  //         {rows.length > 0 ? (
  //           rows.map((row) => (
  //             <TableBodyRow key={row.id}>
  //               {row.getVisibleCells().map((cell) => (
  //                 <TableCell key={cell.id} className={getClassName(cell.column.id)}>
  //                   {flexRender(cell.column.columnDef.cell, cell.getContext())}
  //                 </TableCell>
  //               ))}
  //             </TableBodyRow>
  //           ))
  //         ) : (
  //           <TableFallback text="No Tokens Found" />
  //         )}
  //       </TableBody>
  //     </Table>
  //     <TableFooter
  //       page={page}
  //       pageSize={pageSize}
  //       label="Tokens found"
  //       isLoading={false}
  //       total={walletData?.data?.allTokens.length}
  //       hasData={Boolean(walletData?.data?.allTokens)}
  //       setParams={setParams}
  //     />
  //   </>
  // )
}

export default TokenPerformanceTable
