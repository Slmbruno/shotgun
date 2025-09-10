import { useMemo } from "react"
import { useQuery } from "@tanstack/react-query"

import { useGetAllFavoritesQuery } from "@shotgun/hooks/favorites"
import useMultipleUserTokenTransactionsQuery, {
  APIWalletTrade,
  WalletTradesResponse,
} from "node_modules/@shotgun/hooks/src/account/useMultipleUserTokenTransactionsQuery"

import { TradesFilter } from "../_components/AllTradesTable"

import { TraderType } from "@shotgun/types"
import { SpotTransaction } from "@shotgun/types/spot"
import handleApiResponse from "@shotgun/utils/api"
import { useAccountStore } from "@shotgun/zustand"

import { apiBaseUrl, solanaApiBaseUrl } from "~/constants"
import useSpotTradingStore from "../useSpotTradingStore"

export type SpotTradingTradeWithMaxValue = SpotTransaction & {
  maxValue: number
}

export const useTradesData = (filter: TradesFilter) => {
  const tokenInfo = useSpotTradingStore((s) => s.tokenInfo)
  const tableData = useSpotTradingStore((s) => s.transactions)
  const currentTokenAddress = useSpotTradingStore((s) => s.currentTokenAddress)
  const isTokenInfoLoading = useSpotTradingStore((s) => s.isTokenInfoLoading)
  const isTopTradersLoading = useSpotTradingStore((s) => s.isTopTradersLoading)
  const isTopHoldersLoading = useSpotTradingStore((s) => s.isTopHoldersLoading)
  const isTransactionsLoading = useSpotTradingStore((s) => s.isTransactionsLoading)
  const userTransactions = useSpotTradingStore((s) => s.userTransactions)

  const activeWallets = useAccountStore((s) => s.activeWallets)

  const { data: devTrades, isLoading: isDevTradesLoading } = useQuery({
    queryKey: ["dev-trades"],
    queryFn: async () => {
      const res = await fetch(
        `${solanaApiBaseUrl}/wallet/${tokenInfo?.metadata.dev_address}/trades/${currentTokenAddress}`
      )
      const data = await handleApiResponse<WalletTradesResponse>(res)
      return data
    },
    enabled: !!currentTokenAddress && !!tokenInfo?.metadata.dev_address && filter === "dev",
  })

  const { data: favorites, isLoading: isFavoritesLoading } = useGetAllFavoritesQuery(apiBaseUrl, {
    type: TraderType.SPOT,
  })

  const { data: favoritesTrades, pending: isFavoritesTradesLoading } =
    useMultipleUserTokenTransactionsQuery(
      solanaApiBaseUrl,
      favorites?.map((favorite) => ({
        address: favorite.wallet,
        tokenAddress: currentTokenAddress ?? "",
      })) ?? []
    )

  const favoritesTradesData = useMemo(() => {
    const favorites = Object.keys(favoritesTrades)

    if (favorites.length === 0) return []

    const trades = []

    for (const query of favorites) {
      const data = favoritesTrades[query]

      if (!data) continue

      trades.push(...data.trades)
    }

    return trades
  }, [favoritesTrades])

  const isLoading =
    isTokenInfoLoading ||
    isDevTradesLoading ||
    isFavoritesLoading ||
    isTopTradersLoading ||
    isFavoritesTradesLoading ||
    isTopHoldersLoading ||
    isTransactionsLoading

  const maxUSDValue = useMemo(() => {
    return Math.max(...tableData.map((trade) => trade.volume.usd))
  }, [tableData])

  const yourTrades = useMemo<SpotTradingTradeWithMaxValue[]>(() => {
    if (!currentTokenAddress) return []

    const txs: APIWalletTrade[] = []

    for (const wallet of activeWallets) {
      const walletTxs = userTransactions[wallet]?.[currentTokenAddress]

      if (!walletTxs) continue

      if (walletTxs.length > 0) {
        txs.push(...walletTxs)
      }
    }

    return txs.map((tx) => ({ ...tx, maxValue: maxUSDValue || 0 }))
  }, [currentTokenAddress, activeWallets, userTransactions, maxUSDValue])

  const data = useMemo(() => {
    let selectedData = tableData
    let isSelectedDataLoading = isLoading

    if (filter === "favorites") {
      isSelectedDataLoading = isFavoritesTradesLoading
      selectedData = favoritesTradesData.sort((a, b) => b.time - a.time)
    }

    if (filter === "dev") {
      isSelectedDataLoading = isDevTradesLoading
      selectedData = devTrades?.trades.sort((a, b) => b.time - a.time) ?? []
    }

    if (filter === "you") {
      isSelectedDataLoading = isTransactionsLoading
      selectedData = yourTrades.sort((a, b) => b.time - a.time)
    }

    if (isSelectedDataLoading) return Array(30).fill({}) as SpotTradingTradeWithMaxValue[]

    return selectedData.map((trade) => ({ ...trade, maxValue: maxUSDValue || 0 }))
  }, [
    devTrades?.trades,
    favoritesTradesData,
    filter,
    isDevTradesLoading,
    isFavoritesTradesLoading,
    isLoading,
    isTransactionsLoading,
    maxUSDValue,
    tableData,
    yourTrades,
  ])

  return { data, isLoading, maxUSDValue, favoritesTrades }
}
