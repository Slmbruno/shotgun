import React, { useCallback, useMemo } from "react"
import { useParams, useRouter } from "next/navigation"
import { useQuery } from "@tanstack/react-query"
import { flexRender, getCoreRowModel, useReactTable } from "@tanstack/react-table"
import { useVirtualizer } from "@tanstack/react-virtual"

import { useColumnVisibility } from "~/hooks"

import useWalletDataClient from "~/app/trade/spot/_components/useWalletData"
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

import { ChainKeys } from "@shotgun/types/chains"
import { SOL_ADDRESS, USDC_SOL_ADDRESS, USDT_ADDRESS, WSOL_ADDRESS } from "@shotgun/types/solana"
import { TradeActivity } from "@shotgun/types/spot"
import { cn } from "@shotgun/utils"
import handleApiResponse from "@shotgun/utils/api"

import { solanaApiBaseUrl } from "~/constants"
import { useIsDesktop } from "~/context/ScreenWidthProvider"
import { useTablesStore } from "~/stores/tableDateFormat"
import { columns } from "./columns"

const PAGE_SIZE = 20
const ESTIMATED_ROW_HEIGHT = 40

type Trade = {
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
}

const getWalletTrades = async (walletAddress: string) => {
  const res = await fetch(`${solanaApiBaseUrl}/wallet/${walletAddress}/trades`)
  return handleApiResponse<{
    cursor: string
    trades: Trade[]
  }>(res)
}

const useWalletTradesQuery = (walletAddress: string) => {
  return useQuery({
    queryKey: ["walletTrades", walletAddress],
    queryFn: () => getWalletTrades(walletAddress),
  })
}

type Props = {
  trader?: boolean
  traderAddress?: string
  search?: string
}

const addressesByPriority = [USDC_SOL_ADDRESS, USDT_ADDRESS, WSOL_ADDRESS, SOL_ADDRESS]

export function validateTradeKind(trade: Trade): "BUY" | "SELL" {
  for (const address of addressesByPriority) {
    if (trade.to.address === address) {
      return "SELL"
    }

    if (trade.from.address === address) {
      return "BUY"
    }
  }

  return "BUY"
}

const TraderActivityTable = ({ trader = false, traderAddress, search }: Props) => {
  const { address } = useParams<{ address: string }>()

  const router = useRouter()
  const isDesktop = useIsDesktop()

  const containerRef = React.useRef<HTMLDivElement>(null)

  const { data, isFetching, isLoading } = useWalletTradesQuery(traderAddress ?? address)

  const { spotWallets } = useWalletDataClient()

  const { columnVisibility, setColumnVisibility } = useColumnVisibility(
    useCallback(
      () => ({
        Trader: trader,
        Tx: isDesktop,
        actions: spotWallets.every((wallet) => wallet.address !== traderAddress),
      }),
      [trader, isDesktop, spotWallets, traderAddress]
    )
  )

  const flatData = useMemo(() => {
    if (isLoading) {
      return Array(PAGE_SIZE).fill({}) as (TradeActivity & { maxValue: number })[]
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

    const maxUSDValue = Math.max(...formattedTrades.map((trade) => trade.amount * trade.price))

    return formattedTrades
      .map((trade) => ({
        ...trade,
        maxValue: maxUSDValue,
      }))
      .filter(
        (trade) =>
          trade.token.denom !== "SOL" &&
          trade.token.denom !== "USDC" &&
          (trade.token.token_address.toLowerCase().includes(search?.toLowerCase() ?? "") ||
            trade.token.denom?.toLowerCase().includes(search?.toLowerCase() ?? ""))
      )
  }, [data?.trades, isLoading, search])

  const columnsData = useMemo(
    () =>
      isLoading
        ? columns.map((col) => ({ ...col, cell: () => <Skeleton className="h-5 w-full" /> }))
        : columns,
    [isLoading]
  )

  const table = useReactTable({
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
    estimateSize: () => ESTIMATED_ROW_HEIGHT,
    getScrollElement: () => containerRef.current,
    //measure dynamic row height, except in firefox because it measures table border height incorrectly
    measureElement:
      typeof window !== "undefined" && !navigator.userAgent.includes("Firefox")
        ? (element) => element.getBoundingClientRect().height
        : undefined,
    overscan: 5,
  })

  const handleRowClick = (row: TradeActivity, event: React.MouseEvent) => {
    if (isLoading) return

    const isCtrlClick = event.ctrlKey || event.metaKey
    const isMouseMiddleClick = event.button === 1

    const url = `/trade/spot?token=${row.token.token_address}`

    if (isCtrlClick || isMouseMiddleClick) {
      window.open(url, "_blank")
    } else {
      router.push(url)
    }
  }
  const isTimeDifference = useTablesStore((s) => s.tableFormats["trader-activity-table"])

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
                  className={cn("group relative py-3!", {
                    "w-16":
                      header.id === "Type" || (header.id === "block_time" && isTimeDifference),
                    "w-48": header.id === "block_time" && !isTimeDifference,
                    "flex-1": header.id !== "Type" && header.id !== "block_time",
                    "justify-end": header.id === "actions",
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
                  className={cn("group absolute border-none!", {
                    "bg-border-subtle/20": virtualRow.index % 2 !== 0,
                  })}
                  style={{
                    transform: `translateY(${virtualRow.start}px)`, //this should always be a `style` as it changes on scroll
                  }}
                  onClick={(e) => handleRowClick(row.original, e)}
                >
                  {row.getVisibleCells().map((cell) => {
                    return (
                      <TableCell
                        key={cell.id}
                        className={cn("group relative py-3!", {
                          "w-16":
                            cell.column.id === "Type" ||
                            (cell.column.id === "block_time" && isTimeDifference),
                          "w-48": cell.column.id === "block_time" && !isTimeDifference,
                          "flex-1": cell.column.id !== "Type" && cell.column.id !== "block_time",
                          "justify-end": cell.column.id === "actions",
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

export default TraderActivityTable
