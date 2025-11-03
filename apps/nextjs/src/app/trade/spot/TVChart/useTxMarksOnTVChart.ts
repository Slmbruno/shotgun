import { useCallback, useEffect } from "react"
import { IChartingLibraryWidget } from "public/static/charting_library/charting_library"

import { useTradesData } from "../_hooks/useTradesData"
import { useGetAllFavoritesQuery } from "@shotgun/hooks/favorites"

import { useWalletDataClient } from "../_components/useWalletData"

import { TraderType } from "@shotgun/types"
import { UserTradeForChart } from "@shotgun/types/account"
import { OrderType } from "@shotgun/types/execution"

import { apiBaseUrl } from "~/constants"
import useSpotTradingStore from "../useSpotTradingStore"
import { Event } from "../WebsocketClient"
import { isValidTradingViewWidget } from "./utils"

const useTxMarksOnTVChart = (
  tvWidgetRef: { current: IChartingLibraryWidget | null },
  isChartReady: boolean
) => {
  const tokenInfo = useSpotTradingStore((s) => s.tokenInfo)
  const userTransactions = useSpotTradingStore((s) => s.userTransactions)
  const { addMarks, removeMarks } = useSpotTradingStore((s) => s.actions)

  const { spotWallets } = useWalletDataClient()

  const { favoritesTrades } = useTradesData(null)
  const { data: favorites } = useGetAllFavoritesQuery(apiBaseUrl, {
    type: TraderType.SPOT,
  })

  useEffect(() => {
    if (!tokenInfo) return

    const tokenTransactions: UserTradeForChart[] = []

    spotWallets.forEach((wallet) => {
      const txs = userTransactions[wallet.address]?.[tokenInfo.metadata.address]

      const mappedTxs = txs?.map((trade) => ({
        ...trade,
        type: trade.kind,
        price_usd: trade.price.usd,
        volume_usd: trade.volume.usd,
        tokenAddress: trade.token_address,
      }))

      if (mappedTxs && mappedTxs.length > 0) {
        tokenTransactions.push(...mappedTxs)
      }
    })

    const txMarks: Event[] = tokenTransactions.map(
      (tx) =>
        ({
          kind: tx.type === OrderType.BUY ? "USER_BOUGHT" : "USER_SOLD",
          price: tx.price_usd,
          time: tx.time,
          volume: tx.volume_usd,
        }) as Event
    )

    addMarks(txMarks)
  }, [userTransactions, tokenInfo, spotWallets, addMarks])

  useEffect(() => {
    const favoritesMarks: Event[] = []
    const filteredMarks: Event[] = []
    const walletKeys = Object.keys(favoritesTrades)

    if (walletKeys.length === 0) return

    for (const walletAddress of walletKeys) {
      const walletData = favoritesTrades[walletAddress]

      if (!walletData?.trades) continue

      for (const trade of walletData.trades) {
        const favoriteTrader = favorites?.find((fav) => fav.wallet === trade.wallet)

        const mark: Event = {
          kind: trade.kind === OrderType.BUY ? "FAV_BOUGHT" : "FAV_SOLD",
          price: trade.price.usd,
          time: trade.time,
          volume: trade.volume.usd,
          emoji: favoriteTrader?.extra.emoji ?? "👤",
          name: favoriteTrader?.name,
          address: trade.wallet,
        }

        if (favoriteTrader?.extra.bubbles.active === false) {
          filteredMarks.push(mark)
        } else {
          favoritesMarks.push(mark)
        }
      }
    }

    if (favoritesMarks.length > 0) {
      addMarks(favoritesMarks)
    }

    if (filteredMarks.length > 0) {
      removeMarks(filteredMarks)
    }
  }, [favoritesTrades, favorites, addMarks, removeMarks])

  const cleanupTxMarks = useCallback(() => {
    if (!isChartReady || !isValidTradingViewWidget(tvWidgetRef.current)) return

    try {
      tvWidgetRef.current.activeChart().clearMarks()
    } catch (error) {
      console.error("Error clearing marks on favorites change:", error)
    }
  }, [isChartReady, tvWidgetRef])

  return cleanupTxMarks
}

export default useTxMarksOnTVChart
