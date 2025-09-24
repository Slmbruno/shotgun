"use client"

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react"
import * as Ably from "ably"
import { useAbly, useConnectionStateListener } from "ably/react"

import { useGetUserWalletsQuery } from "@shotgun/hooks/execution"

import { useWalletBalancesStore } from "~/app/trade/spot/_components/useWalletBalancesStore"

import { ChainKeys } from "@shotgun/types/chains"

import { executionApiBaseUrl } from "~/constants"

export type WSBalance = {
  wallet: string
  token: string
  amount: number
}

type WalletBalanceRoom = `balances:${string}`

type WalletBalancesWebsocketContextType = {
  subscribe: (room: WalletBalanceRoom) => void
  unsubscribe: (room: WalletBalanceRoom) => void
}

export const WalletBalancesWebsocketContext =
  createContext<WalletBalancesWebsocketContextType | null>(null)

export const WalletBalancesWebsocketProvider = ({ children }: { children: React.ReactNode }) => {
  const [connectionState, setConnectionState] = useState<Ably.ConnectionState>("disconnected")

  const client = useAbly()
  const channelHandlersRef = useRef(new Map<string, (ablyMessage: Ably.Message) => void>())

  const { data: wallets } = useGetUserWalletsQuery(executionApiBaseUrl)

  const isInitialized = useWalletBalancesStore((s) => s.isInitialized)
  const { updateWalletBalance } = useWalletBalancesStore((s) => s.actions)

  const subscribe = useCallback(
    (room: WalletBalanceRoom) => {
      if (channelHandlersRef.current.has(room)) return

      const messageHandler = (ablyMessage: Ably.Message) => {
        const balance = ablyMessage.data as WSBalance

        if (!ablyMessage.data) return

        updateWalletBalance(balance.wallet, balance)
      }

      void client.channels.get(room).subscribe(messageHandler)
      channelHandlersRef.current.set(room, messageHandler)
    },
    [updateWalletBalance, client.channels]
  )

  const unsubscribe = useCallback(
    (room: WalletBalanceRoom) => {
      const handler = channelHandlersRef.current.get(room)

      if (handler) {
        const channel = client.channels.get(room)
        channelHandlersRef.current.delete(room)
        channel.unsubscribe(handler)

        setTimeout(() => {
          if (channel.state === "attached" && !channelHandlersRef.current.has(room)) {
            void channel.detach()
          }
        }, 100)
      }
    },
    [client.channels]
  )

  useConnectionStateListener((state) => {
    setConnectionState(state.current)
  })

  useEffect(() => {
    if (!wallets || connectionState !== "connected" || !isInitialized) return

    const spotWallets = wallets.filter((wallet) => wallet.chain === ChainKeys.SOLANA)

    spotWallets.forEach((wallet) => {
      if (!channelHandlersRef.current.has(`balances:${wallet.address}`)) {
        subscribe(`balances:${wallet.address}`)
      }
    })

    return () => {
      spotWallets.forEach((wallet) => {
        unsubscribe(`balances:${wallet.address}`)
      })
    }
  }, [wallets, subscribe, connectionState, unsubscribe, isInitialized])

  const contextValue = useMemo(
    () => ({
      subscribe,
      unsubscribe,
    }),
    [subscribe, unsubscribe]
  )

  return (
    <WalletBalancesWebsocketContext.Provider value={contextValue}>
      {children}
    </WalletBalancesWebsocketContext.Provider>
  )
}

export const useWalletBalancesWebsocketClient = () => {
  const context = useContext(WalletBalancesWebsocketContext)

  if (!context) {
    throw new Error(
      "useWalletBalancesWebsocketClient must be used within a WalletBalancesWebsocketProvider"
    )
  }
  return context
}
