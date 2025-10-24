"use client"

import React, { createContext, useMemo, useRef, useState } from "react"
import { useRouter } from "next/navigation"
import {
  createColumnHelper,
  flexRender,
  getCoreRowModel,
  useReactTable,
} from "@tanstack/react-table"
import { Bell, CircleUser, RadioTower, Search } from "lucide-react"
import { toast } from "sonner"

import useSpotQueryState from "../../spot/_hooks/useSpotQueryState"
import { useDebounce, useKolsDataQuery } from "@shotgun/hooks"
import {
  useGetAllFavoritesQuery,
  useGetAllListsQuery,
  useUpdateAllFavoritesFromListMutation,
  useUpdateAllFavoritesMutation,
} from "@shotgun/hooks/favorites"
import { useSpotsQuery } from "@shotgun/hooks/spot"

import { Cell } from "~/components/tableCells"
import { Button, Input, Skeleton } from "~/components/ui"
import { Badge } from "~/components/ui/Badge"
import { Dialog, DialogTrigger } from "~/components/ui/Dialog"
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
  TableWrapper,
} from "~/components/ui/Table"
import { Tooltip, TooltipContent, TooltipTrigger } from "~/components/ui/Tooltip"

import { SortDir, SpotTier, TraderType } from "@shotgun/types"
import { ChainKeys } from "@shotgun/types/chains"
import { Favorite } from "@shotgun/types/favorites"
import { Spot, SpotSortKey } from "@shotgun/types/spot"
import { cn, getTimeDifference } from "@shotgun/utils"
import { formatAmount } from "@shotgun/utils/format"
import { useSpotStore } from "@shotgun/zustand"

import { apiBaseUrl, spotApiBaseUrl } from "~/constants"
import { exportWallets } from "../utils"
import AddFavoriteWalletDialog from "./AddFavoriteWalletDialog"
import FavoriteTraderCell from "./FavoriteTraderCell"
import FavoriteTraderOptions from "./FavoriteTraderOptions"
import ImportFavoriteWalletsDialog from "./ImportFavoriteWalletsDialog"
import LiveTradesTable from "./LiveTradesTable"

type Props = {
  listIdx: number
}

export const SpotTableScrollRefContext =
  createContext<React.RefObject<HTMLDivElement | null> | null>(null)

type SpotWithFavorite = Favorite & { spotData?: Spot }

const columnHelper = createColumnHelper<SpotWithFavorite>()

const FavoritesSpotTable = ({ listIdx }: Props) => {
  const [open, setOpen] = useState(false)
  const [tab, setTab] = useState<"favorites" | "live">("favorites")
  const [searchValue, setSearchValue] = useState("")

  const [debouncedSearchValue] = useDebounce(searchValue, 500)

  const columns = useMemo(
    () => [
      columnHelper.display({
        header: "Trader",
        cell: ({ row }) => (
          <div onClick={(e) => e.stopPropagation()}>
            <FavoriteTraderCell favorite={row.original} />
          </div>
        ),
      }),
      columnHelper.display({
        header: "Trades",
        cell: ({ row }) => {
          if (!row.original.spotData) return null
          return <p>{formatAmount(row.original.spotData.total_trades)}</p>
        },
      }),
      columnHelper.accessor("spotData.last_trade", {
        id: "last_action_timestamp",
        header: "Last Trade",
        cell: ({ row }) => (
          <p>
            {row.original.spotData?.last_trade
              ? getTimeDifference(row.original.spotData.last_trade) + " ago"
              : ""}
          </p>
        ),
      }),
      columnHelper.accessor("spotData.win_rate", {
        header: "Win Rate",
        cell: ({ row }) => {
          if (!row.original.spotData) return null
          return (
            <Cell
              percentage
              colorCoded={false}
              value={row.original.spotData.win_rate}
              decimals={2}
            />
          )
        },
      }),
      columnHelper.accessor("spotData.pnl", {
        header: "PnL",
        cell: ({ row }) => {
          if (!row.original.spotData) return null
          return <Cell value={row.original.spotData.pnl} signed />
        },
      }),
      columnHelper.display({
        id: "Actions",
        cell: ({ row }) => (
          <div
            onClick={(e) => e.stopPropagation()}
            className="flex w-full items-center justify-end gap-2"
          >
            <FavoriteTraderOptions favorite={row.original} />
          </div>
        ),
      }),
    ],
    [listIdx] // TODO: this is needed when switching between lists
  )

  const [{ page, pageSize, sortBy, sortDir }, setParams] = useSpotQueryState()

  const { data: lists } = useGetAllListsQuery(apiBaseUrl, { type: TraderType.SPOT })
  const { data: favorites } = useGetAllFavoritesQuery(apiBaseUrl, { type: TraderType.SPOT })

  const { mutate: updateAllFavoritesMutation } = useUpdateAllFavoritesMutation(apiBaseUrl, {
    type: TraderType.SPOT,
  })
  const { mutate: updateAllFavoritesFromListMutation } = useUpdateAllFavoritesFromListMutation(
    apiBaseUrl,
    { type: TraderType.SPOT }
  )

  const { kols } = useKolsDataQuery(apiBaseUrl)

  const selectedList = useMemo(() => lists?.[listIdx - 1] ?? null, [listIdx, lists])

  const filteredFavorites = useMemo(() => {
    if (selectedList) {
      const ids = selectedList.favorites

      return favorites?.filter((list) => ids.includes(list._id))
    }

    return favorites
  }, [favorites, selectedList])

  const { data, isLoading } = useSpotsQuery(
    spotApiBaseUrl,
    {
      chain: ChainKeys.SOLANA,
      limit: pageSize,
      offset: pageSize * page,
      sortBy,
      tier: SpotTier.ALL_TIME,
      sortDir,
      filters: {},
      traderAddresses: filteredFavorites?.map((favorite) => favorite.wallet),
    },
    { enabled: Boolean(favorites) && filteredFavorites?.length !== 0 }
  )

  const scrollRef = useRef<HTMLDivElement>(null)
  const router = useRouter()

  const { resetPagination } = useSpotStore((s) => s.actions)

  const tableData = useMemo(() => {
    if (isLoading) {
      return Array(pageSize).fill({}) as SpotWithFavorite[]
    }
    if (!filteredFavorites) return []

    return filteredFavorites
      .map((favorite) => ({
        ...favorite,
        spotData: data?.response.find((f) => f.wallet_address === favorite.wallet),
      }))
      .filter((favorite) => {
        const kol = kols[favorite.wallet]

        const addressMatches = favorite.wallet
          .toLowerCase()
          .includes(debouncedSearchValue.toLowerCase())

        if (kol) {
          return (
            addressMatches || kol.name.toLowerCase().includes(debouncedSearchValue.toLowerCase())
          )
        }

        return (
          addressMatches ||
          favorite.name?.toLowerCase().includes(debouncedSearchValue.toLowerCase())
        )
      })
  }, [isLoading, filteredFavorites, pageSize, data?.response, debouncedSearchValue, kols])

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

  const onHeaderClick = async (headerName: SpotSortKey) => {
    let newSortDir = SortDir.DESC

    if (sortBy === headerName) {
      if (sortDir === SortDir.ASC) {
        newSortDir = SortDir.DESC
      }

      if (sortDir === SortDir.DESC) {
        newSortDir = SortDir.ASC
      }
    }

    resetPagination()

    await setParams({ page: 0, sortBy: headerName as unknown as SpotSortKey, sortDir: newSortDir })
  }

  const handleRowClick = (row: SpotWithFavorite, event: React.MouseEvent) => {
    if (isLoading) return

    const isCtrlClick = event.ctrlKey || event.metaKey
    const isMouseMiddleClick = event.button === 1

    const url = `/traders/spot/${row.wallet}`

    if (isCtrlClick || isMouseMiddleClick) {
      window.open(url, "_blank")
    } else {
      router.push(url)
    }
  }

  const { isAllNotificationsActive, isAllBubblesActive, isAllFeedActive } = useMemo(() => {
    return {
      isAllNotificationsActive: favorites?.every((favorite) => favorite.extra.notifications.active),
      isAllBubblesActive: favorites?.every((favorite) => favorite.extra.bubbles.active),
      isAllFeedActive: favorites?.every((favorite) => favorite.extra.feed.active),
    }
  }, [favorites])

  const togleAll = (field: "notifications" | "bubbles" | "feed", value: boolean) => {
    if (selectedList) {
      updateAllFavoritesFromListMutation(
        {
          listId: selectedList._id,
          extra: {
            [field]: { active: value },
          },
        },
        {
          onSuccess: () => {
            toast.success(`All ${selectedList.name} ${field} ${value ? "enabled" : "disabled"}`)
          },
          onError: () => {
            toast.error(`Error updating all ${selectedList.name} ${field}`)
          },
        }
      )

      return
    }

    updateAllFavoritesMutation(
      {
        extra: {
          [field]: { active: value },
        },
      },
      {
        onSuccess: () => {
          toast.success(`All ${field} ${value ? "enabled" : "disabled"}`)
        },
        onError: () => {
          toast.error(`Error updating all ${field}`)
        },
      }
    )
  }

  return (
    <div className="flex flex-1 flex-col overflow-hidden rounded-md border">
      <div className="bg-card flex items-center justify-between border-b px-3 py-2.5">
        <div className="flex items-center gap-2">
          <Badge
            variant={tab === "favorites" ? "primary" : "secondary"}
            onClick={() => setTab("favorites")}
            className="cursor-pointer"
          >
            Tracked Traders
          </Badge>
          <Badge
            variant={tab === "live" ? "primary" : "secondary"}
            onClick={() => setTab("live")}
            className="cursor-pointer"
          >
            Live Trades
          </Badge>
        </div>

        <div className="flex items-center gap-2">
          {tab === "favorites" && (
            <Input
              prefix={<Search className="size-3" />}
              placeholder="Search for name or wallet address"
              inputSize="small"
              value={searchValue}
              onChange={(e) => setSearchValue(e.target.value)}
            />
          )}
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="sm"
                className={cn({ "text-primary": isAllNotificationsActive })}
                onClick={() => togleAll("notifications", !isAllNotificationsActive)}
              >
                <Bell className="size-3" />
                <p>Notifications</p>
              </Button>
            </TooltipTrigger>
            <TooltipContent>
              {isAllNotificationsActive
                ? `Disable All ${selectedList ? `${selectedList.name} ` : ""}Notifications`
                : `Enable All ${selectedList ? `${selectedList.name} ` : ""}Notifications`}
            </TooltipContent>
          </Tooltip>

          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="sm"
                className={cn({ "text-primary": isAllBubblesActive })}
                onClick={() => togleAll("bubbles", !isAllBubblesActive)}
              >
                <CircleUser className="size-3" />
                <p>Bubbles</p>
              </Button>
            </TooltipTrigger>
            <TooltipContent>
              {isAllBubblesActive
                ? `Hide All ${selectedList ? `${selectedList.name} ` : ""}Bubbles`
                : `Show All ${selectedList ? `${selectedList.name} ` : ""}Bubbles`}
            </TooltipContent>
          </Tooltip>

          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="sm"
                className={cn({ "text-primary": isAllFeedActive })}
                onClick={() => togleAll("feed", !isAllFeedActive)}
              >
                <RadioTower className="size-3" />
                <p>Feed</p>
              </Button>
            </TooltipTrigger>
            <TooltipContent>
              {isAllFeedActive
                ? `Hide All ${selectedList ? `${selectedList.name} ` : ""}Feeds`
                : `Show All ${selectedList ? `${selectedList.name} ` : ""}Feeds`}
            </TooltipContent>
          </Tooltip>

          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button variant="execution" size="sm">
                Import
              </Button>
            </DialogTrigger>
            <ImportFavoriteWalletsDialog onClose={() => setOpen(false)} />
          </Dialog>

          <Button
            onClick={() => exportWallets(selectedList, favorites, kols)}
            variant="execution"
            size="sm"
          >
            Export
          </Button>
          <AddFavoriteWalletDialog />
        </div>
      </div>

      {tab === "favorites" ? (
        <SpotTableScrollRefContext.Provider value={scrollRef}>
          <TableWrapper className={cn({ "rounded-none! border-none!": favorites })}>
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
                        onSortClick={() => onHeaderClick(header.id as SpotSortKey)}
                        className={cn({
                          "flex-1": header.id !== "Trader",
                          "flex-[2]": header.id === "Trader",
                        })}
                      />
                    ))}
                  </TableHeaderRow>
                ))}
              </TableHeader>

              <TableBodyWrapper>
                <TableBody ref={scrollRef}>
                  <TableBodyContent>
                    {table.getRowModel().rows.length ? (
                      table.getRowModel().rows.map((row) => (
                        <TableBodyRow
                          key={row.id}
                          className="even:bg-border-subtle/20 border-none!"
                          onClick={(e) => handleRowClick(row.original, e)}
                        >
                          {row.getVisibleCells().map((cell) => (
                            <TableCell
                              key={cell.id}
                              onClick={(e) => cell.column.id === "Copy" && e.stopPropagation()}
                              className={cn({
                                "flex-1": cell.column.id !== "Trader",
                                "flex-[2]": cell.column.id === "Trader",
                              })}
                            >
                              {flexRender(cell.column.columnDef.cell, cell.getContext())}
                            </TableCell>
                          ))}
                        </TableBodyRow>
                      ))
                    ) : (
                      <TableFallback
                        text=""
                        node={
                          <div className="flex flex-col items-center gap-2">
                            <p className="text-foreground text-base font-semibold">
                              No traders found
                            </p>
                            <p className="text-foreground-tertiary mb-4">
                              You are not tracking any traders
                            </p>
                            <AddFavoriteWalletDialog />
                          </div>
                        }
                      />
                    )}
                  </TableBodyContent>
                </TableBody>
              </TableBodyWrapper>
            </Table>

            <TableFooter
              page={page}
              pageSize={pageSize}
              isLoading={isLoading}
              total={tableData.length}
              hasData={Boolean(tableData)}
              setParams={setParams}
            />
          </TableWrapper>
        </SpotTableScrollRefContext.Provider>
      ) : (
        <TableWrapper>
          <LiveTradesTable />
        </TableWrapper>
      )}
    </div>
  )
}

export default FavoritesSpotTable
