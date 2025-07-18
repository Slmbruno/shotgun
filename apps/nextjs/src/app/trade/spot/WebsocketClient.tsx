import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react"
import { useQueryClient } from "@tanstack/react-query"
import useWebSocket, { ReadyState } from "react-use-websocket"

import { useFavoriteAssets } from "./hooks"

import { EXECUTION_SOL_ADDRESS } from "~/app/swap/_components/Swap"

import { SpotTransaction } from "@shotgun/types/spot"
import { Pool, TokenMetadata } from "@shotgun/types/trending"

import { env } from "~/env"
import useSpotTradingStore from "./useSpotTradingStore"

type WSMessageType = "join" | "joined" | "data" | "leave"

export type SpotWatchlist = Record<
  string,
  {
    denom: string
    price: number
    price_change: number
  }
>

type PriceUpdate = {
  price: number
  price_change_1h: number
  price_change_24h: number
}

export type Candle = {
  close: number
  end: number
  high: number
  low: number
  open: number
  start: number
  volume: number
}

export type Event = {
  kind: "DEV_BOUGHT" | "DEV_SOLD"
  price: number | null
  time: number
  volume: number | null
}

type TokenRoom = `token:${string}`
type PriceRoom = `price:${string}`
type CandleRoom = `candles:${string}:${string}` // candles:tokenAddress:interval
type Room = TokenRoom | PriceRoom | CandleRoom

type DataRecord =
  | (Pool & { type: "pool" })
  | { price: number; type: "price" }
  | { holders: number; type: "holders" }
  | (TokenMetadata & { type: "metadata" })
  | (SpotTransaction & { type: "transaction" })

type DataMessage = {
  room: TokenRoom
  type: WSMessageType
  data: DataRecord | null
}

type PriceMessage = {
  room: `price:${string}`
  type: "data"
  data: PriceUpdate | null
}

type CandleMessage = {
  room: CandleRoom
  type: "data"
  data: Candle | Event | null
}

type WebSocketMessage = DataMessage | PriceMessage | CandleMessage

function isPriceMessage(data: WebSocketMessage): data is PriceMessage {
  return data.room.startsWith("price:")
}

function isCandleMessage(data: WebSocketMessage): data is CandleMessage {
  return data.room.startsWith("candles:")
}

function isDataMessage(data: WebSocketMessage): data is DataMessage {
  return !data.room.startsWith("price:") && !data.room.startsWith("candles:")
}

export interface SpotSubscription {
  unsubscribe: () => void
}

/**
 * TODO: See if there is a better way to handle candle subscriptions
 * Subscription client based on hyperliquid's pattern to keep consistency on candle subscriptions
 */
class SpotSubscriptionClient {
  private sendMessage: ((message: { type: string; room: string }) => void) | null = null
  private candleCallbacks = new Map<CandleRoom, (data: Candle | Event) => void>()

  setWebSocketSender(sender: (message: { type: string; room: string }) => void) {
    this.sendMessage = sender
  }

  handleMessage(message: WebSocketMessage) {
    if (isCandleMessage(message) && message.data) {
      const callback = this.candleCallbacks.get(message.room)
      callback?.(message.data)
    }
  }

  candle(room: CandleRoom, callback: (data: Candle | Event) => void): SpotSubscription {
    this.candleCallbacks.set(room, callback)

    if (this.sendMessage) {
      this.sendMessage({ type: "join", room })
    }

    return {
      unsubscribe: () => {
        this.candleCallbacks.delete(room)

        if (this.sendMessage) {
          this.sendMessage({ type: "leave", room })
        }
      },
    }
  }
}

export const subscriptionClient = new SpotSubscriptionClient()

const WebSocketClientContext = createContext<{
  isLoading: boolean
  isPaused: boolean
  readyState: ReadyState
  pause: () => void
  resume: () => void
  subscribe: (room: Room) => void
  unsubscribe: (room: Room) => void
} | null>(null)

// TODO: merge with trenches websocket client
export const WebSocketClientProvider = ({ children }: { children: React.ReactNode }) => {
  const [isPaused, setIsPaused] = useState(false)
  const [isLoading, setIsLoading] = useState(true)

  const [tempTransactions, setTempTransactions] = useState<SpotTransaction[]>([])

  const [favoriteAssets] = useFavoriteAssets()

  const { currentTokenAddress, actions } = useSpotTradingStore()

  const queryClient = useQueryClient()

  const { sendJsonMessage, readyState, lastMessage } = useWebSocket(env.NEXT_PUBLIC_WS_URL, {
    shouldReconnect: () => true,
    reconnectInterval: 3000,
    reconnectAttempts: 10,
  })

  useEffect(() => {
    subscriptionClient.setWebSocketSender(sendJsonMessage)
  }, [sendJsonMessage])

  const handlePause = useCallback(() => {
    setIsPaused(true)
  }, [])

  const handleResume = useCallback(() => {
    queryClient.setQueryData<SpotTransaction[]>(["token-trades"], (old) => {
      if (!old) return

      return [...tempTransactions, ...old].slice(0, 50)
    })
    setTempTransactions([])
    setIsPaused(false)
  }, [queryClient, tempTransactions])

  const onWSMessage = useCallback(
    (message: WebSocketMessage) => {
      if (isLoading) setIsLoading(false)

      if (!message.data) return

      subscriptionClient.handleMessage(message)

      const tokenAddress = message.room.split(":")[1]

      if (isPriceMessage(message)) {
        const payload = message.data

        const asset = favoriteAssets.find((e) => e.address === tokenAddress)
        if (tokenAddress && asset) {
          actions.updateWatchlist({
            [tokenAddress]: {
              denom: asset.denom,
              price: payload.price,
              price_change: payload.price_change_24h,
            },
          })
        }

        if (tokenAddress === currentTokenAddress) {
          actions.updatePrice(tokenAddress, payload.price)
        }
      } else if (isDataMessage(message)) {
        const { data, type } = message

        switch (type) {
          case "joined": {
            break
          }
          case "data": {
            switch (data.type) {
              case "pool":
                if (tokenAddress === currentTokenAddress) {
                  actions.updateTokenInfo(tokenAddress, { pool: data })
                }
                break
              case "price":
                if (tokenAddress === currentTokenAddress) {
                  actions.updatePrice(tokenAddress, data.price)
                }
                break
              case "metadata":
                if (tokenAddress === currentTokenAddress) {
                  actions.updateTokenInfo(tokenAddress, { metadata: data })
                }
                break
              case "holders":
                if (tokenAddress === currentTokenAddress) {
                  actions.updateHolders(tokenAddress, { holders: data.holders })
                }
                break
              case "transaction": {
                if (isPaused) {
                  setTempTransactions((old) => [data, ...old])
                  return
                }

                actions.addTransaction(data)

                break
              }

              default:
            }

            break
          }
          default:
            console.error("Unknown message type:", type)
            break
        }
      }
    },
    [currentTokenAddress, favoriteAssets, isLoading, isPaused, actions]
  )

  useEffect(() => {
    if (lastMessage?.data) {
      try {
        const data = JSON.parse(lastMessage.data as string) as WebSocketMessage
        onWSMessage(data)
      } catch (error: unknown) {
        console.error(
          "Failed to parse WebSocket message:",
          error instanceof Error ? error.message : String(error)
        )
      }
    }
  }, [lastMessage, onWSMessage])

  const subscribe = useCallback(
    (room: Room) => {
      if (readyState === ReadyState.OPEN) {
        sendJsonMessage({ type: "join", room })
      }
    },
    [readyState, sendJsonMessage]
  )

  const unsubscribe = useCallback(
    (room: Room) => {
      if (readyState === ReadyState.OPEN) {
        sendJsonMessage({ type: "leave", room })
      }
    },
    [readyState, sendJsonMessage]
  )

  useEffect(() => {
    subscribe(`price:${EXECUTION_SOL_ADDRESS}`)
    // favoriteAssets.forEach((asset) => {
    //   subscribe(`price:${asset.address}`)
    // })
    return () => unsubscribe(`price:${EXECUTION_SOL_ADDRESS}`)
  }, [subscribe, unsubscribe])

  const contextValue = useMemo(
    () => ({
      isLoading,
      isPaused,
      readyState,
      subscribe,
      unsubscribe,
      pause: handlePause,
      resume: handleResume,
    }),
    [isLoading, isPaused, readyState, subscribe, handlePause, handleResume, unsubscribe]
  )

  return (
    <WebSocketClientContext.Provider value={contextValue}>
      {children}
    </WebSocketClientContext.Provider>
  )
}

const useWebsocketClient = () => {
  const context = useContext(WebSocketClientContext)

  if (!context) {
    throw new Error("useWebsocketClient must be used within a WebSocketClientContext")
  }

  return context
}
export default useWebsocketClient
