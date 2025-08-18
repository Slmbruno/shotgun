"use client"

import React, { createContext, useCallback, useContext, useMemo, useRef } from "react"
import * as Ably from "ably"
import { useAbly } from "ably/react"

export type WalletBalance = {
  wallet: string
  token: string
  amount: number
}

type WalletBalanceRoom = `balances:${string}`

type WalletBalancesWebsocketContextType = {
  subscribe: (room: WalletBalanceRoom) => void
  unsubscribe: (room: WalletBalanceRoom) => void
  registerBalanceListener: (
    room: WalletBalanceRoom,
    callback: (balance: WalletBalance) => void
  ) => () => void
}

export const WalletBalancesWebsocketContext =
  createContext<WalletBalancesWebsocketContextType | null>(null)

export const useWalletBalancesWebsocketClient = () => {
  const context = useContext(WalletBalancesWebsocketContext)
  if (!context) {
    throw new Error(
      "useWalletBalancesWebsocketClient must be used within a WalletBalancesWebsocketProvider"
    )
  }
  return context
}

export const WalletBalancesWebsocketProvider = ({ children }: { children: React.ReactNode }) => {
  const client = useAbly()
  const channelHandlersRef = useRef(new Map<string, (ablyMessage: Ably.Message) => void>())
  const balanceListenersRef = useRef(new Map<WalletBalanceRoom, (balance: WalletBalance) => void>())

  const subscribe = useCallback(
    (room: WalletBalanceRoom) => {
      if (channelHandlersRef.current.has(room)) {
        return
      }
      const messageHandler = (ablyMessage: Ably.Message) => {
        const balance = ablyMessage.data as WalletBalance
        if (!ablyMessage.data) return
        const callback = balanceListenersRef.current.get(room)
        if (callback) callback(balance)
      }
      void client.channels.get(room).subscribe(messageHandler)
      channelHandlersRef.current.set(room, messageHandler)
    },
    [client.channels]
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

  const registerBalanceListener = useCallback(
    (room: WalletBalanceRoom, callback: (balance: WalletBalance) => void) => {
      balanceListenersRef.current.set(room, callback)
      return () => {
        balanceListenersRef.current.delete(room)
      }
    },
    []
  )

  const contextValue = useMemo(
    () => ({
      subscribe,
      unsubscribe,
      registerBalanceListener,
    }),
    [subscribe, unsubscribe, registerBalanceListener]
  )

  return (
    <WalletBalancesWebsocketContext.Provider value={contextValue}>
      {children}
    </WalletBalancesWebsocketContext.Provider>
  )
}
