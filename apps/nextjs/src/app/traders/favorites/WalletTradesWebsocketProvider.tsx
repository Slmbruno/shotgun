"use client"

import React, { createContext, useCallback, useEffect, useMemo, useRef } from "react"
import { useQueryClient } from "@tanstack/react-query"
import * as Ably from "ably"
import { useAbly } from "ably/react"
import { toast } from "sonner"

import { useKolsDataQuery } from "@shotgun/hooks"
import { useGetAllFavoritesQuery } from "@shotgun/hooks/favorites"
import { SpotTradesResponse } from "node_modules/@shotgun/hooks/src/account/useMultipleUserTokenTransactionsQuery"

import WalletTradeToast from "~/app/swap/_components/SwapToaster"
import { useWalletBalancesStore } from "~/app/trade/spot/_components/useWalletBalancesStore"
import useWalletDataClient from "~/app/trade/spot/_components/useWalletData"

import { TraderType } from "@shotgun/types"
import { OrderType } from "@shotgun/types/execution"
import { SpotTransaction } from "@shotgun/types/spot"
import { formatAddress } from "@shotgun/utils/format"
import { useAblyConnectionStore, useAccountStore } from "@shotgun/zustand"

import useSpotTradingStore from "~/app/trade/spot/useSpotTradingStore"
import { Event } from "~/app/trade/spot/WebsocketClient"
import { apiBaseUrl } from "~/constants"

type WalletRoom = `txs:${string}`

type WalletTradesWebsocketContextType = {
  subscribe: (room: WalletRoom) => void
  unsubscribe: (room: WalletRoom) => void
}

const WalletTradesWebsocketContext = createContext<WalletTradesWebsocketContextType | null>(null)

/**
 * This provider is used to subscribe to the trades websocket and update the transactions and portfolio data
 * It subscribes to the trades of favorite wallets and the spot wallets
 */
export const WalletTradesWebsocketProvider = ({ children }: { children: React.ReactNode }) => {
  const profile = useAccountStore((s) => s.profile)
  const transactions = useSpotTradingStore((s) => s.transactions)
  const { addUserTransactions, addMarks, addTransaction } = useSpotTradingStore((s) => s.actions)
  const currentTokenAddress = useSpotTradingStore((s) => s.currentTokenAddress)

  const client = useAbly()
  const queryClient = useQueryClient()
  const { spotWallets } = useWalletDataClient()
  const connectionState = useAblyConnectionStore((s) => s.connectionState)

  const { kols } = useKolsDataQuery(apiBaseUrl)
  const { data: favorites } = useGetAllFavoritesQuery(apiBaseUrl, { type: TraderType.SPOT })
  const { updatePortfolioDataWithTx } = useWalletBalancesStore((s) => s.actions)

  const prevWalletsRef = useRef<string[]>([])
  const channelHandlers = useRef(new Map<string, (ablyMessage: Ably.Message) => void>())

  // Refs to avoid stale closures in websocket handlers
  const transactionsRef = useRef(transactions)
  const currentTokenAddressRef = useRef(currentTokenAddress)
  const favoritesRef = useRef(favorites)

  useEffect(() => {
    transactionsRef.current = transactions
    currentTokenAddressRef.current = currentTokenAddress
    favoritesRef.current = favorites
  }, [transactions, currentTokenAddress, favorites])

  const onUserWalletTxCallback = useCallback(
    (tx: SpotTransaction) => {
      const existingTx = transactionsRef.current.find((entry) => entry.tx === tx.tx)

      addUserTransactions([tx])

      if (existingTx) return

      updatePortfolioDataWithTx(tx, tx.token_address)

      if (currentTokenAddressRef.current === tx.token_address) {
        addTransaction(tx)
      }
    },
    [addUserTransactions, updatePortfolioDataWithTx, addTransaction]
  )

  const onFavoriteWalletTxCallback = useCallback(
    (tx: SpotTransaction) => {
      // Update the walletTrades query that LiveTradesTable uses
      queryClient.setQueryData(["walletTrades", tx.wallet], (old: SpotTradesResponse | null) => {
        const prevTrades = old?.trades || []

        if (prevTrades.length === 0) {
          return {
            cursor: "",
            trades: [tx],
          }
        }

        // Add new trade at the beginning (most recent first)
        return { ...old, trades: [tx, ...prevTrades] }
      })

      if (currentTokenAddressRef.current === tx.token_address) {
        const favoriteTrader = favoritesRef.current?.find((fav) => fav.wallet === tx.wallet)

        const mark: Event = {
          kind: tx.kind === OrderType.BUY ? "FAV_BOUGHT" : "FAV_SOLD",
          price: tx.price.usd,
          time: tx.time,
          volume: tx.volume.usd,
          emoji: favoriteTrader?.extra.emoji ?? "👤",
          name: favoriteTrader?.name,
          address: tx.wallet,
        }
        addMarks([mark])
      }

      const favorite = favoritesRef.current?.find((w) => w.wallet === tx.wallet)
      const isNotificationsActive = favorite?.extra.notifications.active

      if (!favorite || isNotificationsActive === false) return

      const displayName = favorite.name ?? kols[tx.wallet]?.name ?? formatAddress(tx.wallet, 1)
      const tokenDetails = tx.token_info
      const symbol = tokenDetails?.symbol || tokenDetails?.name || "TOKEN"

      toast.custom(
        (t) => (
          <WalletTradeToast
            emoji={favorite.extra.emoji}
            displayName={displayName}
            solAmount={Number(tx.volume.sol)}
            tokenAddress={tx.token_address}
            symbol={symbol}
            tokenImage={tokenDetails?.image}
            type={tx.kind}
            toastId={t}
          />
        ),
        { position: "top-center" }
      )
    },
    [queryClient, addMarks, kols]
  )

  const subscribe = useCallback(
    (room: WalletRoom, isUserWallet = false) => {
      if (channelHandlers.current.has(room)) return

      const messageHandler = (ablyMessage: Ably.Message) => {
        const tx = ablyMessage.data as SpotTransaction

        if (isUserWallet) {
          onUserWalletTxCallback(tx)
        } else {
          onFavoriteWalletTxCallback(tx)
        }
      }

      void client.channels.get(room).subscribe(messageHandler)
      channelHandlers.current.set(room, messageHandler)
    },
    [client.channels, onUserWalletTxCallback, onFavoriteWalletTxCallback]
  )

  const unsubscribe = useCallback(
    (room: WalletRoom) => {
      const handler = channelHandlers.current.get(room)

      if (handler) {
        client.channels.get(room).unsubscribe(handler)
        channelHandlers.current.delete(room)
      }
    },
    [client]
  )

  useEffect(() => {
    if (!favorites || !profile || connectionState !== "connected") return

    const favoriteWallets = favorites.map((account) => account.wallet)
    const spotWalletAddresses = spotWallets.map((wallet) => wallet.address)
    const allWallets = Array.from(new Set([...favoriteWallets, ...spotWalletAddresses]))
    const prevWallets = prevWalletsRef.current

    allWallets
      .filter((wallet) => !prevWallets.includes(wallet))
      .forEach((wallet) => {
        const isUserWallet = spotWalletAddresses.includes(wallet)
        subscribe(`txs:${wallet}`, isUserWallet)
      })

    prevWallets
      .filter((wallet) => !allWallets.includes(wallet))
      .forEach((wallet) => {
        unsubscribe(`txs:${wallet}`)
      })
    prevWalletsRef.current = allWallets
  }, [connectionState, favorites, profile, spotWallets, subscribe, unsubscribe])

  const contextValue = useMemo(() => ({ subscribe, unsubscribe }), [subscribe, unsubscribe])

  return (
    <WalletTradesWebsocketContext.Provider value={contextValue}>
      {children}
    </WalletTradesWebsocketContext.Provider>
  )
}

export default WalletTradesWebsocketProvider
