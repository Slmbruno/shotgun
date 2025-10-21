import React, { useCallback, useMemo, useRef } from "react"
import { useParams, useRouter } from "next/navigation"
import { flexRender, getCoreRowModel, useReactTable } from "@tanstack/react-table"
import { useVirtualizer } from "@tanstack/react-virtual"

import useWalletTradesQuery from "../../_hooks/useWalletTradesQuery"
import { useColumnVisibility } from "~/hooks"

import useWalletDataClient from "~/app/trade/spot/_components/useWalletData"
import { isStablecoin } from "~/app/trade/spot/_components/YourHoldingsTable/utils"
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
import { OrderType } from "@shotgun/types/execution"
import { TradeActivity } from "@shotgun/types/spot"
import { cn } from "@shotgun/utils"

import { useIsDesktop } from "~/context/ScreenWidthProvider"
import { useTablesStore } from "~/stores/tableDateFormat"
import { columns } from "./columns"

const PAGE_SIZE = 20
const ESTIMATED_ROW_HEIGHT = 40

const getClassName = (id: string, isTimeDifference: boolean) => {
  return cn("group relative py-3!", {
    "w-16": id === "Type" || (id === "block_time" && isTimeDifference),
    "w-48": id === "block_time" && !isTimeDifference,
    "flex-1": id !== "Type" && id !== "block_time",
    "justify-end": id === "actions",
  })
}

type Props = {
  trader?: boolean
  traderAddresses?: string[]
  search?: string
}

const TraderActivityTable = ({ trader = false, traderAddresses, search }: Props) => {
  const { address } = useParams<{ address: string }>()

  const router = useRouter()
  const isDesktop = useIsDesktop()

  const isTimeDifference = useTablesStore((s) => s.tableFormats["trader-activity-table"])

  const containerRef = useRef<HTMLDivElement>(null)

  const { data, pending: isLoading } = useWalletTradesQuery(traderAddresses ?? [address])

  const { spotWallets } = useWalletDataClient()

  const showActions = useMemo(() => {
    return spotWallets.every((wallet) => !traderAddresses?.includes(wallet.address))
  }, [spotWallets, traderAddresses])

  const { columnVisibility, setColumnVisibility } = useColumnVisibility(
    useCallback(
      () => ({
        Trader: trader,
        Tx: isDesktop,
        actions: showActions,
      }),
      [trader, isDesktop, showActions]
    )
  )

  const flatData = useMemo(() => {
    if (isLoading) {
      return Array(PAGE_SIZE).fill({}) as (TradeActivity & { maxValue: number })[]
    }

    const formattedTrades: TradeActivity[] = data.map((trade) => {
      return {
        chain: ChainKeys.SOLANA,
        wallet_address: trade.wallet,
        token: {
          denom: trade.token_info?.symbol ?? null,
          chain: ChainKeys.SOLANA,
          token_address: trade.token_address,
          decimals: trade.token_info?.decimals ?? null,
          image: trade.token_info?.image ?? "",
        },
        transaction_id: trade.tx,
        block_number: 0,
        block_time: trade.time,
        action_type: trade.kind === OrderType.BUY ? "BUY" : "SELL",
        amount: trade.amount,
        price: trade.price.usd,
      }
    })

    const maxUSDValue = Math.max(...formattedTrades.map((trade) => trade.amount * trade.price))

    return formattedTrades
      .map((trade) => ({ ...trade, maxValue: maxUSDValue }))
      .filter(
        (trade) =>
          !isStablecoin(trade.token.token_address) &&
          (trade.token.token_address.toLowerCase().includes(search?.toLowerCase() ?? "") ||
            trade.token.denom?.toLowerCase().includes(search?.toLowerCase() ?? ""))
      )
      .sort((a, b) => b.block_time - a.block_time)
  }, [data, isLoading, search])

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

  return (
    <div className="flex h-full flex-col">
      <table>
        <TableHeader>
          {table.getHeaderGroups().map((headerGroup) => (
            <HeaderTableRow key={headerGroup.id}>
              {headerGroup.headers.map((header) => (
                <TableHead
                  key={header.id}
                  header={header}
                  className={getClassName(header.id, isTimeDifference ?? false)}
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
                        className={getClassName(cell.column.id, isTimeDifference ?? false)}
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

        {isLoading && (
          <div className="grid h-12 w-full place-content-center">
            <div className="flex items-center gap-3">
              <p>Loading trades</p>
              <Loader size={16} />
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default TraderActivityTable
