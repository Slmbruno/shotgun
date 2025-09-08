import { useMemo } from "react"
import { useQuery } from "@tanstack/react-query"

import { useGetAllFavoritesQuery } from "@shotgun/hooks/favorites"
import {
  APIWalletTrade,
  WalletTradesResponse,
} from "node_modules/@shotgun/hooks/src/account/useMultipleUserTokenTransactionsQuery"

import { TraderType } from "@shotgun/types"
import { SpotTransaction } from "@shotgun/types/spot"
import handleApiResponse from "@shotgun/utils/api"
import { useAccountStore } from "@shotgun/zustand"

import { apiBaseUrl, solanaApiBaseUrl } from "~/constants"
import useSpotTradingStore from "../useSpotTradingStore"

export type SpotTradingTradeWithMaxValue = SpotTransaction & {
  maxValue: number
}

export const useTradesData = (
  filter: "dev" | "you" | null
): { data: SpotTradingTradeWithMaxValue[]; isLoading: boolean; maxUSDValue: number } => {
  const tokenInfo = useSpotTradingStore((s) => s.tokenInfo)
  const tableData = useSpotTradingStore((s) => s.transactions)
  const currentTokenAddress = useSpotTradingStore((s) => s.currentTokenAddress)
  const isTokenInfoLoading = useSpotTradingStore((s) => s.isTokenInfoLoading)
  const isTopTradersLoading = useSpotTradingStore((s) => s.isTopTradersLoading)
  const isTopHoldersLoading = useSpotTradingStore((s) => s.isTopHoldersLoading)
  const isTransactionsLoading = useSpotTradingStore((s) => s.isTransactionsLoading)

  const { isLoading: isFavoritesLoading } = useGetAllFavoritesQuery(apiBaseUrl, {
    type: TraderType.SPOT,
  })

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

  const isLoading =
    isTokenInfoLoading ||
    isFavoritesLoading ||
    isTopTradersLoading ||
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

  console.log("yourTrades", yourTrades)

  const data = useMemo(() => {
    const skeletonData = Array(30).fill({}) as SpotTradingTradeWithMaxValue[]

    if (filter === "dev") {
      if (isDevTradesLoading) return skeletonData

      return devTrades?.trades.map((trade) => ({ ...trade, maxValue: maxUSDValue || 0 }))
    }

    if (filter === "you") {
      if (isTransactionsLoading) return skeletonData

      return yourTrades.map((trade) => ({ ...trade, maxValue: maxUSDValue || 0 }))
    }

    if (isLoading) return skeletonData

    //todo: map this into the table data to avoid unnecessary compute on the table cells
    return tableData.map((trade) => ({ ...trade, maxValue: maxUSDValue }))
  }, [
    devTrades?.trades,
    filter,
    isDevTradesLoading,
    isLoading,
    isTransactionsLoading,
    maxUSDValue,
    tableData,
    yourTrades,
  ])

  return {
    data: data || [],
    isLoading: isLoading || isDevTradesLoading,
    maxUSDValue,
  }
}
