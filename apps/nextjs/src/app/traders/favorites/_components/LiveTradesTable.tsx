import React, { useMemo, useRef } from "react"
import { useRouter } from "next/navigation"
import {
  createColumnHelper,
  flexRender,
  getCoreRowModel,
  useReactTable,
} from "@tanstack/react-table"
import { useVirtualizer } from "@tanstack/react-virtual"

import { useSolPrice } from "@shotgun/hooks"
import { useGetAllFavoritesQuery, useGetAllListsQuery } from "@shotgun/hooks/favorites"
import useWalletTradesQuery from "~/app/traders/spot/[address]/_hooks/useWalletTradesQuery"

import { validateTradeKind } from "../../spot/[address]/_components/TraderActivityTable"
import BuyCell from "~/app/_trending/_components/TrendingTokensTable/BuyCell"
import { TimeAgo } from "~/app/trade/spot/_components/AllTradesTable/columns"
import AmountCell from "~/app/trade/spot/_components/TradesPanel/AmountCell"
import AmountHeader from "~/app/trade/spot/_components/TradesPanel/AmountHeader"
import { Cell } from "~/components/tableCells"
import { Image, Skeleton } from "~/components/ui"
import {
  HeaderTableRow,
  TableBody,
  TableCell,
  TableFallback,
  TableHead,
  TableHeader,
  TableRow,
} from "~/components/ui/Table"

import { TraderType } from "@shotgun/types"
import { ChainKeys } from "@shotgun/types/chains"
import { Favorite } from "@shotgun/types/favorites"
import { SpotToken, SpotTransaction } from "@shotgun/types/spot"
import { cn } from "@shotgun/utils"
import { TPageKey } from "@shotgun/zustand/useSettingsStore"

import { apiBaseUrl, solanaApiBaseUrl } from "~/constants"
import FavoriteTraderCell from "./FavoriteTraderCell"

const TWELVE_HOURS_IN_SECONDS = 12 * 60 * 60

type LiveTradeData = SpotTransaction & {
  token: SpotToken
  favorite: Favorite
}
const columnHelper = createColumnHelper<LiveTradeData>()

const getClassname = (id: string) => {
  return cn(id === "time" ? "w-14" : "flex-1")
}

const Trader = ({ wallet }: { wallet: string }) => {
  const { data: favorites } = useGetAllFavoritesQuery(apiBaseUrl, {
    type: TraderType.SPOT,
  })

  const favorite = favorites?.find((favorite) => favorite.wallet === wallet)

  return <FavoriteTraderCell favorite={favorite!} />
}

const LiveTradesTable = ({ selectedLists }: { selectedLists?: Set<string> }) => {
  const router = useRouter()
  const containerRef = useRef<HTMLDivElement>(null)

  const columns = useMemo(
    () => [
      columnHelper.display({
        id: "time",
        cell: ({ row }) => <TimeAgo timestamp={row.original.time} />,
      }),
      columnHelper.display({
        id: "Trader",
        header: "Trader",
        cell: ({ row }) => <Trader wallet={row.original.wallet} />,
      }),
      columnHelper.display({
        id: "Token",
        header: "Token",
        cell: ({ row }) => (
          <div className="flex items-center gap-1 text-xs">
            <Image src={row.original.token.image ?? undefined} className="size-5 rounded-full" />
            <p className="group-hover:underline">{row.original.token.denom}</p>
          </div>
        ),
      }),
      columnHelper.display({
        id: "Total USD",
        header: () => <AmountHeader tableId="live-trades-table-amount" />,
        cell: ({ row }) => (
          <AmountCell
            isSol
            tableId="live-trades-table-amount"
            type={row.original.kind}
            amount={row.original.volume.sol ?? 0}
            value={row.original.volume.usd}
          />
        ),
      }),
      columnHelper.display({
        id: "Price",
        header: "Price",
        cell: ({ row }) => (
          <>
            <Cell value={row.original.price.usd} colorCoded={false} />
            <BuyCell
              compact
              className="absolute top-1/2 right-4 hidden -translate-y-1/2 group-hover:flex"
              size="sm"
              pageKey={TPageKey.WALLET_TRACKER}
              token={{
                address: row.original.token.token_address,
                symbol: row.original.token.denom ?? "",
                decimals: row.original.token.decimals,
              }}
            />
          </>
        ),
      }),
    ],
    []
  )

  const { data: favorites, isLoading: isFavoritesLoading } = useGetAllFavoritesQuery(apiBaseUrl, {
    type: TraderType.SPOT,
  })

  const { data: lists, isLoading: isListsLoading } = useGetAllListsQuery(apiBaseUrl, {
    type: TraderType.SPOT,
  })

  const favoriteWallets = useMemo(() => {
    const selectedFavorites = new Set()

    const allFavoritesSelected = !selectedLists || selectedLists.size === 0

    if (!allFavoritesSelected)
      lists?.forEach((list) => {
        list.favorites.forEach((favorite) => {
          if (selectedLists.has(list._id)) {
            selectedFavorites.add(favorite)
          }
        })
      })

    return (
      favorites
        ?.filter(
          (favorite) =>
            favorite.extra.feed.active &&
            (allFavoritesSelected ? true : selectedFavorites.has(favorite._id))
        )
        .map((favorite) => favorite.wallet) ?? []
    )
  }, [favorites, lists, selectedLists])

  const { data: favoritesTrades, pending: isFavoritesTradesLoading } =
    useWalletTradesQuery(favoriteWallets)

  const favoritesData = useMemo(() => {
    return favorites?.reduce(
      (acc, favorite) => {
        acc[favorite.wallet] = favorite
        return acc
      },
      {} as Record<string, Favorite>
    )
  }, [favorites])

  const { data: solPrice, isLoading: isSolPriceLoading } = useSolPrice(solanaApiBaseUrl)

  const isLoading = useMemo(
    () => isFavoritesTradesLoading || isFavoritesLoading || isSolPriceLoading || isListsLoading,
    [isFavoritesTradesLoading, isFavoritesLoading, isSolPriceLoading, isListsLoading]
  )

  const tableData = useMemo(() => {
    if (isLoading) return Array(30).fill({}) as LiveTradeData[]

    const currentTime = Date.now() / 1000
    const twelveHoursAgo = currentTime - TWELVE_HOURS_IN_SECONDS

    const formattedTrades: LiveTradeData[] = favoritesTrades
      .filter((trade) => trade.time > twelveHoursAgo)
      .sort((a, b) => b.time - a.time)
      .map((trade) => {
        const isBuy = validateTradeKind(trade) === "BUY"

        const relevantData = isBuy ? trade.to : trade.from

        const favorite = favoritesData?.[trade.wallet]

        const solPriceValue = solPrice?.price ?? 0
        const tokenPriceInSol = relevantData.price_usd / solPriceValue

        return {
          tx: trade.tx,
          kind: isBuy ? "buy" : "sell",
          amount: relevantData.amount,
          price: {
            usd: relevantData.price_usd,
            sol: tokenPriceInSol,
          },
          volume: {
            usd: relevantData.amount * relevantData.price_usd,
            sol: relevantData.amount * tokenPriceInSol,
          },
          wallet: trade.wallet,
          time: trade.time,
          program: trade.program,
          token: {
            denom: relevantData.token.symbol,
            chain: ChainKeys.SOLANA,
            token_address: relevantData.address,
            decimals: relevantData.token.decimals,
            image: relevantData.token.image,
          },
          favorite: favorite!,
        }
      })

    return formattedTrades
  }, [favoritesData, favoritesTrades, isLoading, solPrice])

  const columnsData = useMemo(
    () =>
      isLoading
        ? columns.map((col) => ({ ...col, cell: () => <Skeleton className="h-5 w-full" /> }))
        : columns,
    [isLoading, columns]
  )

  const table = useReactTable({
    data: tableData,
    columns: columnsData,
    getCoreRowModel: getCoreRowModel(),
  })

  const { rows } = table.getRowModel()

  const rowVirtualizer = useVirtualizer({
    count: rows.length,
    estimateSize: () => 64,
    getScrollElement: () => containerRef.current,
    measureElement:
      typeof window !== "undefined" && !navigator.userAgent.includes("Firefox")
        ? (element) => element.getBoundingClientRect().height
        : undefined,
    overscan: 5,
  })

  return (
    <>
      <table className="w-full">
        <TableHeader>
          {table.getHeaderGroups().map((headerGroup) => (
            <HeaderTableRow key={headerGroup.id}>
              {headerGroup.headers.map((header) => (
                <TableHead key={header.id} header={header} className={getClassname(header.id)} />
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
              height: rows.length > 0 ? `${rowVirtualizer.getTotalSize()}px` : "100%",
            }}
          >
            {rowVirtualizer.getVirtualItems().length ? (
              rowVirtualizer.getVirtualItems().map((virtualRow) => {
                const row = rows[virtualRow.index]!

                return (
                  <TableRow
                    key={row.id}
                    onClick={() =>
                      router.push(`/trade/spot?token=${row.original.token.token_address}`)
                    }
                    data-index={virtualRow.index}
                    ref={(node) => rowVirtualizer.measureElement(node)}
                    style={{
                      transform: `translateY(${virtualRow.start}px)`,
                    }}
                    className={cn("group absolute border-none!", {
                      "bg-border-subtle/20": virtualRow.index % 2 !== 0,
                    })}
                  >
                    {row.getVisibleCells().map((cell) => {
                      return (
                        <TableCell key={cell.id} className={getClassname(cell.column.id)}>
                          {flexRender(cell.column.columnDef.cell, cell.getContext())}
                        </TableCell>
                      )
                    })}
                  </TableRow>
                )
              })
            ) : (
              <TableFallback text="No trades found in the last 12 hours" colSpan={columns.length} />
            )}
          </TableBody>
        </table>
      </div>
    </>
  )
}

export default LiveTradesTable
