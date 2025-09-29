"use client"

import React, { createContext, useCallback, useEffect, useMemo, useRef } from "react"
import { useQueryClient } from "@tanstack/react-query"
import * as Ably from "ably"
import { useAbly } from "ably/react"
import { toast } from "sonner"

import { useKolsDataQuery } from "@shotgun/hooks"
import { useGetAllFavoritesQuery } from "@shotgun/hooks/favorites"
import { Trade } from "~/app/traders/spot/[address]/_hooks/useWalletTradesQuery"
import { APIWalletTradeWithTokenAddress } from "node_modules/@shotgun/hooks/src/account/useMultipleUserTokenTransactionsQuery"

import useWalletDataClient from "~/app/trade/spot/_components/useWalletData"
import WalletTradeToast from "~/app/traders/favorites/_components/WalletTradeToast"

import { TraderType } from "@shotgun/types"
import { formatAddress } from "@shotgun/utils/format"
import { useAccountStore } from "@shotgun/zustand"

import useSpotTradingStore from "~/app/trade/spot/useSpotTradingStore"
import { Event } from "~/app/trade/spot/WebsocketClient"
import { apiBaseUrl } from "~/constants"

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

  const { data: favorites } = useGetAllFavoritesQuery(apiBaseUrl, { type: TraderType.SPOT })

  const { kols } = useKolsDataQuery(apiBaseUrl)

  const prevWalletsRef = useRef<string[]>([])
  const channelHandlers = useRef(new Map<string, (ablyMessage: Ably.Message) => void>())

  const queryClient = useQueryClient()

  const subscribe = useCallback(
    (room: WalletRoom, isUserWallet = false) => {
      if (channelHandlers.current.has(room)) return

      const messageHandler = (ablyMessage: Ably.Message) => {
        const data = ablyMessage.data as WalletTradeFull

        const formattedData = transformWSDataToChartFormat(data)

        if (isUserWallet) {
          addUserTransactions([formattedData])
          return
        }

        const tokenAddress = data.type === "buy" ? data.to.address : data.from_.address

        // Update the walletTrades query that LiveTradesTable uses
        queryClient.setQueryData(
          ["walletTrades", data.wallet],
          (
            old: {
              cursor: string
              trades: Trade[]
            } | null
          ) => {
            const prevTrades = old?.trades || []

            // TODO: Check if this is necessary
            // Transform the websocket data to match the Trade format
            const transformedTrade: Trade = {
              from: {
                address: data.from_.address,
                amount: data.from_.amount,
                price_usd: data.from_.price_usd,
                token: {
                  name: data.from_.token.name || "",
                  image: data.from_.token.image || "",
                  symbol: data.from_.token.symbol || "",
                  decimals: data.from_.token.decimals || 0,
                },
              },
              to: {
                address: data.to.address,
                amount: data.to.amount,
                price_usd: data.to.price_usd,
                token: {
                  name: data.to.token.name || "",
                  image: data.to.token.image || "",
                  symbol: data.to.token.symbol || "",
                  decimals: data.to.token.decimals || 0,
                },
              },
              price: {
                usd: data.price.usd,
                sol: data.price.sol || 0,
              },
              program: data.program,
              time: data.time,
              tx: data.tx,
              volume: {
                usd: data.volume.usd,
                sol: data.volume.sol || 0,
              },
              wallet: data.wallet,
            }

            if (prevTrades.length === 0) {
              return {
                cursor: "",
                trades: [transformedTrade],
              }
            }

            // Add new trade at the beginning (most recent first)
            return { ...old, trades: [transformedTrade, ...prevTrades] }
          }
        )

        if (currentTokenAddress === tokenAddress) {
          const favoriteTrader = favorites?.find((fav) => fav.wallet === data.wallet)

          const mark: Event = {
            kind: data.type === "buy" ? "FAV_BOUGHT" : "FAV_SOLD",
            price: data.price.usd,
            time: data.time,
            volume: data.volume.usd,
            emoji: favoriteTrader?.extra.emoji ?? "👤",
            name: favoriteTrader?.name,
            address: data.wallet,
          }
          addMarks([mark])
        }

        const favorite = favorites?.find((w) => w.wallet === data.wallet)
        const displayName =
          favorite?.name ?? kols[data.wallet]?.name ?? formatAddress(data.wallet, 1)
        const tokenDetails = data.type === "buy" ? data.to : data.from_
        const symbol = tokenDetails.token.symbol || tokenDetails.token.name || "TOKEN"

        if (favorite?.extra.notifications.active === false) return

        toast.custom(
          (t) => (
            <WalletTradeToast
              emoji={favorite?.extra.emoji}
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
    [
      client.channels,
      queryClient,
      favorites,
      addUserTransactions,
      addMarks,
      currentTokenAddress,
      kols,
    ]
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
