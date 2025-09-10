"use client"

import React, { createContext, useCallback, useEffect, useMemo, useRef } from "react"
import { useQueryClient } from "@tanstack/react-query"
import * as Ably from "ably"
import { useAbly } from "ably/react"
import { toast } from "sonner"

import { useGetAllFavoritesQuery } from "@shotgun/hooks/favorites"
import { APIWalletTradeWithTokenAddress } from "node_modules/@shotgun/hooks/src/account/useMultipleUserTokenTransactionsQuery"

import useWalletDataClient from "~/app/trade/spot/_components/useWalletData"
import { getEmojiFromExtra } from "~/app/traders/_components/TraderHeader"
import WalletTradeToast from "~/app/traders/favorites/_components/WalletTradeToast"

import { TraderType } from "@shotgun/types"
import { formatAddress } from "@shotgun/utils/format"
import { useAccountStore } from "@shotgun/zustand"

import useSpotTradingStore from "~/app/trade/spot/useSpotTradingStore"
import { Event } from "~/app/trade/spot/WebsocketClient"

type UsdSol = {
  usd: number
  sol?: number | null
}

type WalletTradeTokenInfo = {
  name?: string | null
  symbol?: string | null
  image?: string | null
  decimals?: number | null
}

type WalletTradeTokenDetails = {
  address: string
  amount: number
  price_usd: number
  token: WalletTradeTokenInfo
}

type WalletTrade = {
  tx: string
  from_: WalletTradeTokenDetails
  to: WalletTradeTokenDetails
  price: UsdSol
  volume: UsdSol
  wallet: string
  time: number
  program: string
}

type WalletTradeFull = WalletTrade & {
  type: "buy" | "sell"
  pools: string[]
}

const transformWSDataToChartFormat = (data: WalletTradeFull): APIWalletTradeWithTokenAddress => {
  const isBuy = data.type === "buy"

  return {
    kind: data.type,
    amount: isBuy ? data.to.amount : data.from_.amount,
    program: data.program,
    price: { usd: data.price.usd },
    volume: { usd: data.volume.usd },
    time: data.time,
    wallet: data.wallet,
    tx: data.tx,
    fees_paid: 0,
    pools: [],
    tokenAddress: isBuy ? data.to.address : data.from_.address,
  }
}

type WalletRoom = `txs:${string}`

type WalletTradesWebsocketContextType = {
  subscribe: (room: WalletRoom) => void
  unsubscribe: (room: WalletRoom) => void
}

const WalletTradesWebsocketContext = createContext<WalletTradesWebsocketContextType | null>(null)

export const WalletTradesWebsocketProvider = ({ children }: { children: React.ReactNode }) => {
  const profile = useAccountStore((s) => s.profile)
  const { addUserTransactions, addMarks } = useSpotTradingStore((s) => s.actions)
  const currentTokenAddress = useSpotTradingStore((s) => s.currentTokenAddress)

  const client = useAbly()
  const { spotWallets } = useWalletDataClient()

  const { data: favorites } = useGetAllFavoritesQuery("/api", { type: TraderType.SPOT })

  const prevWalletsRef = useRef<string[]>([])
  const channelHandlers = useRef(new Map<string, (ablyMessage: Ably.Message) => void>())

  const queryClient = useQueryClient()

  const subscribe = useCallback(
    (room: WalletRoom, isUserWallet = false) => {
      if (channelHandlers.current.has(room)) return

      const messageHandler = (ablyMessage: Ably.Message) => {
        const wsMessage = {
          room,
          type: "data",
          data: ablyMessage.data as WalletTradeFull,
        }

        const data = wsMessage.data

        const formattedData = transformWSDataToChartFormat(data)

        if (isUserWallet) {
          addUserTransactions([formattedData])
          return
        }

        const tokenAddress = data.type === "buy" ? data.to.address : data.from_.address

        queryClient.setQueryData(
          ["favoritesTrades", data.wallet, tokenAddress],
          (
            old: {
              trades: APIWalletTradeWithTokenAddress[]
              next_cursor: string | null
              has_next_page: boolean
            } | null
          ) => {
            const prevTrades = old?.trades || []

            if (prevTrades.length === 0) {
              return {
                next_cursor: null,
                has_next_page: false,
                trades: [formattedData],
              }
            }
            return { ...old, trades: [...prevTrades, formattedData] }
          }
        )

        if (currentTokenAddress === tokenAddress) {
          const favoriteTrader = favorites?.find((fav) => fav.wallet === data.wallet)
          let traderEmoji = "👤"

          if (favoriteTrader) {
            traderEmoji =
              getEmojiFromExtra(favoriteTrader.extra) || favoriteTrader.name?.slice(0, 2) || "👤"
          }

          const mark: Event = {
            kind: data.type === "buy" ? "FAV_BOUGHT" : "FAV_SOLD",
            price: data.price.usd,
            time: data.time,
            volume: data.volume.usd,
            emoji: traderEmoji,
            name: favoriteTrader?.name,
            address: data.wallet,
          }
          addMarks([mark])
        }

        const account = favorites?.find((w) => w.wallet === data.wallet)
        const displayName = account?.name || formatAddress(data.wallet, 1)
        const tokenDetails = data.type === "buy" ? data.to : data.from_
        const symbol = tokenDetails.token.symbol || tokenDetails.token.name || "TOKEN"

        toast.custom(
          (t) => (
            <WalletTradeToast
              displayName={displayName}
              solAmount={Number(data.volume.sol)}
              tokenAddress={tokenDetails.address}
              symbol={symbol}
              tokenImage={tokenDetails.token.image}
              type={data.type}
              toastId={t}
            />
          ),
          { position: "bottom-left" }
        )
      }

      void client.channels.get(room).subscribe(messageHandler)
      channelHandlers.current.set(room, messageHandler)
    },
    [client.channels, queryClient, favorites, addUserTransactions, addMarks, currentTokenAddress]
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
    if (!favorites || !profile || client.connection.state !== "connected") return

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
  }, [client, favorites, profile, spotWallets, subscribe, unsubscribe])

  const contextValue = useMemo(
    () => ({
      subscribe,
      unsubscribe,
    }),
    [subscribe, unsubscribe]
  )

  return (
    <WalletTradesWebsocketContext.Provider value={contextValue}>
      {children}
    </WalletTradesWebsocketContext.Provider>
  )
}

export default WalletTradesWebsocketProvider
