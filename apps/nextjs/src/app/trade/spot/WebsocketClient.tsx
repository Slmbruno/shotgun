import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react"
import { useQueryClient } from "@tanstack/react-query"
import * as Ably from "ably"
import { useAbly } from "ably/react"

import { useFavoriteAssets } from "./hooks"

import { SpotTransaction } from "@shotgun/types/spot"
import { Pool, TokenMetadata } from "@shotgun/types/trending"

import { WSOL_ADDRESS } from "~/constants/solana"
import useSpotTradingStore from "./useSpotTradingStore"

type WSMessageType = "join" | "data" | "leave"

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
  kind: "DEV_BOUGHT" | "DEV_SOLD" | "MIGRATED"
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

type EventMessage = {
  room: `events:${string}`
  type: "data"
  data: Event | null
}

type WebSocketMessage = DataMessage | PriceMessage | CandleMessage | EventMessage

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
  private subscriptions = new Map<CandleRoom, (data: Candle | Event) => void>()

  setWebSocketSender(sender: (message: { type: string; room: string }) => void) {
    this.sendMessage = sender
  }

  handleMessage(message: WebSocketMessage) {
    if (isCandleMessage(message) && message.data) {
      const callback = this.subscriptions.get(message.room)
      callback?.(message.data)
    }
  }

  candle(room: CandleRoom, callback: (data: Candle | Event) => void): SpotSubscription {
    this.subscriptions.set(room, callback)

    if (this.sendMessage) {
      this.sendMessage({ type: "join", room })
    }

    return {
      unsubscribe: () => {
        this.subscriptions.delete(room)

        // TODO: check if this is needed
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

  const [favoriteAssets, setFavoriteAssets] = useFavoriteAssets()

  const actions = useSpotTradingStore((s) => s.actions)
  const currentTokenAddress = useSpotTradingStore((s) => s.currentTokenAddress)

  const queryClient = useQueryClient()

  const client = useAbly()

  // Track subscribed channels and their handlers
  const channelHandlers = useRef(new Map<string, (ablyMessage: Ably.Message) => void>())

  // Queue for pending subscription/unsubscription requests
  const messageQueue = useRef<{ type: "join" | "leave"; room: Room }[]>([])

  // Keep ref in sync with state to avoid stale closures in websocket callback
  const isPausedRef = useRef(isPaused)

  useEffect(() => {
    isPausedRef.current = isPaused
  }, [isPaused])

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

      const tokenAddress = message.room.split(":")[1]

      if (isCandleMessage(message)) {
        subscriptionClient.handleMessage(message)

        const payload = message.data

        if ("kind" in payload) {
          console.log("ADD MARK", payload)
          actions.addMarks([
            {
              kind: payload.kind,
              price: payload.price,
              time: Number(payload.time.toFixed(0)),
              volume: payload.volume,
            },
          ])
        }
      } else if (isPriceMessage(message)) {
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
                if (isPausedRef.current) {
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
    [actions, currentTokenAddress, favoriteAssets, isLoading]
  )

  const sendJsonMessage = useCallback(
    (message: { type: string; room: string }) => {
      if (message.type === "join") {
        const channelName = message.room

        // Check if already subscribed to prevent duplicates
        if (channelHandlers.current.has(channelName)) {
          return
        }

        const channel = client.channels.get(channelName)

        const messageHandler = (ablyMessage: Ably.Message) => {
          const room = message.room as Room

          let wsMessage: WebSocketMessage
          if (room.startsWith("price:")) {
            wsMessage = {
              room: room as PriceRoom,
              type: "data",
              data: ablyMessage.data as PriceUpdate,
            }
          } else if (room.startsWith("candles:")) {
            wsMessage = {
              room: room as CandleRoom,
              type: "data",
              data: ablyMessage.data as Candle | Event,
            }
          } else {
            wsMessage = {
              room: room as TokenRoom,
              type: "data",
              data: ablyMessage.data as DataRecord,
            }
          }

          onWSMessage(wsMessage)
        }

        // Store the handler reference for proper cleanup
        channelHandlers.current.set(channelName, messageHandler)
        void channel.subscribe(messageHandler)
      } else if (message.type === "leave") {
        const channelName = message.room
        const handler = channelHandlers.current.get(channelName)

        if (handler) {
          const channel = client.channels.get(channelName)
          channelHandlers.current.delete(channelName)

          // Handle unsubscribe and cleanup with proper error handling
          channel.unsubscribe(handler)

          // Only detach if no other handlers are using this channel
          // and avoid immediate detach to prevent conflicts
          setTimeout(() => {
            if (channel.state === "attached" && !channelHandlers.current.has(channelName)) {
              void channel.detach()
            }
          }, 100)
        }
      }
    },
    [client, onWSMessage]
  )

  useEffect(() => {
    subscriptionClient.setWebSocketSender(sendJsonMessage)
  }, [sendJsonMessage])

  const processQueueOnWebsocketStateChange = useCallback(() => {
    if (!messageQueue.current.length) return

    const queue = [...messageQueue.current]
    messageQueue.current = []

    queue.forEach((message) => sendJsonMessage(message))
  }, [sendJsonMessage])

  useEffect(() => {
    if (client.connection.state === "connected") {
      processQueueOnWebsocketStateChange()
    }
  }, [client.connection.state, processQueueOnWebsocketStateChange])

  const removeFromQueue = useCallback((type: "join" | "leave", room: Room) => {
    const index = messageQueue.current.findIndex((msg) => msg.type === type && msg.room === room)
    if (index !== -1) messageQueue.current.splice(index, 1)
  }, [])

  const existsInQueue = useCallback((type: "join" | "leave", room: Room) => {
    return messageQueue.current.find((msg) => msg.type === type && msg.room === room)
  }, [])

  const subscribe = useCallback(
    (room: Room) => {
      if (client.connection.state === "connected") {
        return sendJsonMessage({ type: "join", room })
      }

      if (existsInQueue("join", room)) return

      removeFromQueue("leave", room)
      messageQueue.current.push({ type: "join", room })
    },
    [client.connection.state, sendJsonMessage, existsInQueue, removeFromQueue]
  )

  const unsubscribe = useCallback(
    (room: Room) => {
      if (client.connection.state === "connected") {
        return sendJsonMessage({ type: "leave", room })
      }

      removeFromQueue("join", room)
    },
    [client.connection.state, sendJsonMessage, removeFromQueue]
  )

  useEffect(() => {
    if (client.connection.state === "connected") {
      const assets = favoriteAssets.map((asset) => asset.address)

      if (!assets.includes(WSOL_ADDRESS)) {
        setFavoriteAssets((prev) => [
          ...prev,
          { address: WSOL_ADDRESS, denom: "SOL", poolAddress: "" },
        ])
      }

      favoriteAssets.forEach((asset) => {
        if (messageQueue.current.find((msg) => msg.room === `price:${WSOL_ADDRESS}`)) return

        subscribe(`price:${asset.address}`)
      })
    }

    return () => unsubscribe(`price:${WSOL_ADDRESS}`)
  }, [client.connection.state, favoriteAssets, setFavoriteAssets, subscribe, unsubscribe])

  const contextValue = useMemo(
    () => ({
      isLoading,
      isPaused,
      subscribe,
      unsubscribe,
      pause: handlePause,
      resume: handleResume,
    }),
    [isLoading, isPaused, subscribe, handlePause, handleResume, unsubscribe]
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
