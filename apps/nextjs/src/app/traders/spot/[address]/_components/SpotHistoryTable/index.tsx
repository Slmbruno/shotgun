"use client"

import { useCallback, useMemo, useRef } from "react"
import { useQuery } from "@tanstack/react-query"
import { flexRender, getCoreRowModel, useReactTable } from "@tanstack/react-table"
import { useVirtualizer } from "@tanstack/react-virtual"

import { useColumnVisibility } from "~/hooks"

import Loader from "~/components/Loader"
import { Skeleton } from "~/components/ui"
import {
  HeaderTableRow,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "~/components/ui/Table"

import { SortDir } from "@shotgun/types"
import { ChainKeys } from "@shotgun/types/chains"
import { TradeActivity } from "@shotgun/types/spot"
import { cn } from "@shotgun/utils"
import handleApiResponse from "@shotgun/utils/api"

import { solanaApiBaseUrl } from "~/constants"
import { useIsDesktop } from "~/context/ScreenWidthProvider"
import { validateTradeKind } from "../TraderActivityTable"
import { columns } from "./columns"

const PAGE_SIZE = 20
const ESTIMATED_ROW_HEIGHT = 40

const getWalletTokenTrades = async (walletAddress: string, tokenAddress: string) => {
  const res = await fetch(`${solanaApiBaseUrl}/wallet/${walletAddress}/trades/${tokenAddress}`)
  return handleApiResponse<{
    cursor: string
    trades: {
      from: {
        address: string
        amount: number
        price_usd: number
        token: { name: string; image: string; symbol: string; decimals: number }
      }
      price: { usd: number; sol: number }
      program: string
      time: number
      to: {
        address: string
        amount: number
        price_usd: number
        token: { name: string; image: string; symbol: string; decimals: number }
      }
      tx: string
      volume: { usd: number; sol: number }
      wallet: string
    }[]
  }>(res)
}

const useWalletTokenTradesQuery = (walletAddress: string, tokenAddress: string) => {
  return useQuery({
    queryKey: ["walletTokenTrades", walletAddress, tokenAddress],
    queryFn: () => getWalletTokenTrades(walletAddress, tokenAddress),
  })
}

type Props = {
  walletAddress: string
  tokenAddress: string
}

const SpotHistoryTable = ({ walletAddress, tokenAddress }: Props) => {
  const isDesktop = useIsDesktop()
  const containerRef = useRef<HTMLDivElement>(null)
  const { data, isFetching, isLoading } = useWalletTokenTradesQuery(walletAddress, tokenAddress)

  const { columnVisibility, setColumnVisibility } = useColumnVisibility(
    useCallback(
      () => ({
        Tx: isDesktop,
        "Size Delta": isDesktop,
        "Market Price": isDesktop,
      }),
      [isDesktop]
    )
  )

  const columnsData = useMemo(
    () =>
      isLoading
        ? columns.map((col) => ({ ...col, cell: () => <Skeleton className="h-10 w-full" /> }))
        : columns,
    [isLoading]
  )
  const flatData = useMemo(() => {
    if (isLoading) {
      return Array(PAGE_SIZE).fill({}) as TradeActivity[]
    }

    const formattedTrades: TradeActivity[] = (data?.trades ?? []).map((trade) => {
      const isBuy = validateTradeKind(trade) === "BUY"
      const relevantData = isBuy ? trade.to : trade.from

      return {
        chain: ChainKeys.SOLANA,
        wallet_address: trade.wallet,
        token: {
          denom: relevantData.token.symbol,
          chain: ChainKeys.SOLANA,
          token_address: relevantData.address,
          decimals: relevantData.token.decimals,
          image: relevantData.token.image,
        },
        transaction_id: trade.tx,
        block_number: 0,
        block_time: trade.time,
        action_type: isBuy ? "BUY" : "SELL",
        amount: relevantData.amount,
        price: relevantData.price_usd,
      }
    })

    return formattedTrades
  }, [data?.trades, isLoading])

  const table = useReactTable<TradeActivity>({
    data: flatData,
    columns: columnsData,
    state: { columnVisibility },
    onColumnVisibilityChange: setColumnVisibility,
    getCoreRowModel: getCoreRowModel(),
    manualPagination: true,
  })

  const { rows } = table.getRowModel()

  const rowVirtualizer = useVirtualizer({
    count: rows.length,
    estimateSize: () => ESTIMATED_ROW_HEIGHT, //estimate row height for accurate scrollbar dragging
    getScrollElement: () => containerRef.current,
    //measure dynamic row height, except in firefox because it measures table border height incorrectly
    measureElement:
      typeof window !== "undefined" && !navigator.userAgent.includes("Firefox")
        ? (element) => element.getBoundingClientRect().height
        : undefined,
    overscan: 5,
  })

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
                  sortDir={SortDir.DESC}
                  sortBy="Time"
                  className={cn(header.id === "Tx" ? "w-12" : "flex-1", {
                    "justify-end":
                      header.id !== "Action" && header.id !== "price" && header.id !== "Date",
                  })}
                />
              ))}
            </HeaderTableRow>
          ))}
        </TableHeader>
      </table>

      <div ref={containerRef} className="custom-scrollbar relative size-full overflow-auto">
        <table className={cn("size-full caption-bottom border-collapse")}>
          <TableBody
            className="grid"
            style={{
              height: `${rowVirtualizer.getTotalSize()}px`, //tells scrollbar how big the table is
            }}
          >
            {rowVirtualizer.getVirtualItems().map((virtualRow) => {
              const row = rows[virtualRow.index]!

              return (
                <TableRow
                  key={row.id}
                  data-index={virtualRow.index} //needed for dynamic row height measurement
                  ref={(node) => rowVirtualizer.measureElement(node)} //measure dynamic row height
                  className="absolute"
                  style={{
                    transform: `translateY(${virtualRow.start}px)`, //this should always be a `style` as it changes on scroll
                  }}
                >
                  {row.getVisibleCells().map((cell) => {
                    return (
                      <TableCell
                        key={cell.id}
                        className={cn(cell.column.id === "Tx" ? "w-12" : "flex-1", {
                          "justify-end":
                            cell.column.id !== "Action" &&
                            cell.column.id !== "price" &&
                            cell.column.id !== "Date",
                        })}
                      >
                        {flexRender(cell.column.columnDef.cell, cell.getContext())}
                      </TableCell>
                    )
                  })}
                </TableRow>
              )
            })}
          </TableBody>
        </table>

        {isFetching && (
          <div className="grid h-12 w-full place-content-center">
            <div className="flex items-center gap-3">
              <p>Loading trades</p>
              <Loader size={16} />
            </div>
          </div>
        )}
      </div>
    </>
  )
}

export default SpotHistoryTable
