"use client"

import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef } from "react"
import * as Ably from "ably"
import { useAbly } from "ably/react"

import { useWalletBalancesStore } from "~/app/trade/spot/_components/useWalletBalancesStore"

import { useAblyConnectionStore } from "@shotgun/zustand"

type PriceRoom = `price:${string}`

type PriceUpdate = {
  price: number
  price_change_1h: number
  price_change_24h: number
}

type PricesClientContextType = {
  subscribe: (room: PriceRoom) => void
  unsubscribe: (room: PriceRoom) => void
}

const PricesClientContext = createContext<PricesClientContextType | null>(null)

export const PricesClientProvider = ({ children }: { children: React.ReactNode }) => {
  const client = useAbly()
  const connectionState = useAblyConnectionStore((s) => s.connectionState)

  const balances = useWalletBalancesStore((s) => s.balances)
  const isInitialized = useWalletBalancesStore((s) => s.isInitialized)
  const { updateTokenPrice } = useWalletBalancesStore((s) => s.actions)

  const channelHandlers = useRef(new Map<string, (ablyMessage: Ably.Message) => void>())

  const subscribe = useCallback(
    (room: PriceRoom) => {
      if (channelHandlers.current.has(room)) return

      const messageHandler = (ablyMessage: Ably.Message) => {
        const priceUpdate = ablyMessage.data as PriceUpdate
        const parts = room.split(":")
        const maybeTokenAddress = parts[1]

        if (!maybeTokenAddress) return

        const tokenAddress = maybeTokenAddress

        updateTokenPrice(tokenAddress, priceUpdate.price)
      }

      const channel = client.channels.get(room)
      void channel.subscribe(messageHandler)
      channelHandlers.current.set(room, messageHandler)
    },
    [client.channels, updateTokenPrice]
  )

  const unsubscribe = useCallback(
    (room: PriceRoom) => {
      const handler = channelHandlers.current.get(room)

      if (!handler) return

      const channel = client.channels.get(room)
      channelHandlers.current.delete(room)
      channel.unsubscribe(handler)

      setTimeout(() => {
        if (channel.state === "attached" && !channelHandlers.current.has(room)) {
          void channel.detach()
        }
      }, 100)
    },
    [client.channels]
  )

  useEffect(() => {
    if (!isInitialized || connectionState !== "connected") return

    // Get all unique token addresses from all wallet balances
    const tokenAddresses = new Set<string>()
    Object.values(balances).forEach((walletBalances) => {
      Object.keys(walletBalances).forEach((tokenAddress) => {
        tokenAddresses.add(tokenAddress)
      })
    })

    // TODO: unsubscribe when token balance is 0

    tokenAddresses.forEach((tokenAddress) => {
      const room: PriceRoom = `price:${tokenAddress}`

      if (!channelHandlers.current.has(room)) {
        subscribe(room)
      }
    })

    return () => {
      tokenAddresses.forEach((tokenAddress) => {
        unsubscribe(`price:${tokenAddress}`)
      })
    }
  }, [isInitialized, connectionState, balances, subscribe, unsubscribe])

  const contextValue = useMemo(
    () => ({
      subscribe,
      unsubscribe,
    }),
    [subscribe, unsubscribe]
  )

  return (
    <PricesClientContext.Provider value={contextValue}>{children}</PricesClientContext.Provider>
  )
}

export const usePricesClient = () => {
  const context = useContext(PricesClientContext)

  if (!context) {
    throw new Error("usePricesClient must be used within a PricesClientProvider")
  }

  return context
}
