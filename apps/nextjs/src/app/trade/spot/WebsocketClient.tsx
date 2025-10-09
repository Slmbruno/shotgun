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
import { useAbly } from "ably/react"
import { Bar } from "public/static/charting_library/charting_library"

import { useFavoriteAssets } from "./hooks"

import { useWalletBalancesStore } from "./_components/useWalletBalancesStore"

import { PoolStats, SpotTransaction } from "@shotgun/types/spot"
import {
  HoldersInfo,
  Pool,
  PoolPrice,
  TokenFees,
  TokenInfo,
  TokenMetadata,
} from "@shotgun/types/trending"
import { useAblyConnectionStore } from "@shotgun/zustand"

import { Candle, CandleBuilder } from "~/app/trade/spot/CandleBuilder"
import {
  INTERVAL_SEC_TO_STRING,
  INTERVAL_STRING_TO_SEC,
  SHOTGUN_RESOLUTIONS,
} from "~/app/trade/spot/utils"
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

type BaseEvent = {
  price: number | null
  time: number
  volume: number | null
}

export type Event =
  | (BaseEvent & {
      kind: "DEV_BOUGHT" | "DEV_SOLD" | "MIGRATED" | "USER_BOUGHT" | "USER_SOLD"
    })
  | (BaseEvent & {
      kind: "FAV_BOUGHT" | "FAV_SOLD"
      emoji: string
      name: string | undefined
      address: string
    })

type TokenRoom = `token:${string}`
type PriceRoom = `price:${string}`
type PoolRoom = `pool:${string}`
type EventRoom = `events:${string}`
type Room = TokenRoom | PriceRoom | PoolRoom

type TokenUpdate = {
  token: Partial<TokenMetadata> | undefined
  pool: Partial<Pool> | undefined
  holders: Partial<HoldersInfo> | undefined
  fees: Partial<TokenFees> | undefined
  holdings: Record<string, number> | undefined
}

type PoolUpdate = {
  pool: Partial<Pool> | undefined
  stats: Partial<PoolStats> | undefined
  prices: PoolPrice[] | undefined
  txs: SpotTransaction[] | undefined
  events: Event[] | undefined
}

type TokenMessage = {
  room: TokenRoom
  type: WSMessageType
  data: TokenUpdate | null
}

type PriceMessage = {
  room: PriceRoom
  type: WSMessageType
  data: PriceUpdate | null
}

type PoolMessage = {
  room: PoolRoom
  type: WSMessageType
  data: PoolUpdate | null
}

type EventMessage = {
  room: EventRoom
  type: WSMessageType
  data: Event | null
}

type WebSocketMessage = TokenMessage | PriceMessage | PoolMessage | EventMessage

function isPriceMessage(data: WebSocketMessage): data is PriceMessage {
  return data.room.startsWith("price:")
}

function isPoolMessage(data: WebSocketMessage): data is PoolMessage {
  return data.room.startsWith("pool:")
}
function isTokenMessage(data: WebSocketMessage): data is TokenMessage {
  return data.room.startsWith("token:")
}

export interface SpotSubscription {
  unsubscribe: () => void
}

class SpotSubscriptionClient {
  private subscriptions = new Map<string, (data: Candle) => void>()

  private sendMessage: ((message: { type: string; room: string }) => void) | null = null
  private setupCandleBuilder: ((intervalSec: number, lastCandle: Bar | undefined) => void) | null =
    null
  setWebSocketSender(sender: (message: { type: string; room: string }) => void) {
    this.sendMessage = sender
  }
  setSetupCandleBuilder(fn: (intervalSec: number, lastCandle: Bar | undefined) => void) {
    this.setupCandleBuilder = fn
  }

  private getCandleRoomKey(tokenAddress: string, intervalString: string): string {
    return `${tokenAddress}:${intervalString}`
  }

  private getCandleParams(
    tokenAddress: string,
    intervalString: string
  ): { intervalSec: number; poolRoom: PoolRoom } {
    return {
      intervalSec: INTERVAL_STRING_TO_SEC[intervalString as SHOTGUN_RESOLUTIONS],
      poolRoom: `pool:${tokenAddress}`,
    }
  }

  private subscribePoolRoom(poolRoom: PoolRoom) {
    if (this.sendMessage) {
      this.sendMessage({ type: "join", room: poolRoom })
    }
  }

  private unsubscribePoolRoom(poolRoom: PoolRoom) {
    if (this.sendMessage) {
      this.sendMessage({ type: "leave", room: poolRoom })
    }
  }

  subscribeToPool(tokenAddress: string) {
    const poolRoom: PoolRoom = `pool:${tokenAddress}`
    this.subscribePoolRoom(poolRoom)
  }

  unsubscribeFromPool(tokenAddress: string) {
    const poolRoom: PoolRoom = `pool:${tokenAddress}`
    this.unsubscribePoolRoom(poolRoom)
  }

  candle(
    tokenAddress: string,
    intervalString: string,
    lastCandle: Bar | undefined,
    callback: (data: Candle) => void
  ): SpotSubscription {
    const roomKey = this.getCandleRoomKey(tokenAddress, intervalString)
    const { intervalSec } = this.getCandleParams(tokenAddress, intervalString)

    if (this.setupCandleBuilder) this.setupCandleBuilder(intervalSec, lastCandle)

    this.subscriptions.set(roomKey, callback)

    return {
      unsubscribe: () => {
        this.subscriptions.delete(roomKey)
      },
    }
  }
  handleCandleUpdate(tokenAddress: string, intervalString: string, candle: Candle) {
    const roomKey = this.getCandleRoomKey(tokenAddress, intervalString)
    const callback = this.subscriptions.get(roomKey)
    if (callback) callback(candle)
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
  setupCandleBuilder: (intervalSec: number, lastCandle: Bar | undefined) => void
} | null>(null)

// TODO: merge with trenches websocket client
export const WebSocketClientProvider = ({ children }: { children: React.ReactNode }) => {
  const [isPaused, setIsPaused] = useState(false)
  const [isLoading, setIsLoading] = useState(true)

  const [tempTransactions, setTempTransactions] = useState<SpotTransaction[]>([])

  const candleBuilderRef = useRef<CandleBuilder | null>(null)
  const candleIntervalSecRef = useRef<number | null>(null)

  const [favoriteAssets] = useFavoriteAssets()

  const actions = useSpotTradingStore((s) => s.actions)
  const currentTokenAddress = useSpotTradingStore((s) => s.currentTokenAddress)
  const { updatePortfolioDataWithTx } = useWalletBalancesStore((s) => s.actions)

  const client = useAbly()
  const connectionState = useAblyConnectionStore((s) => s.connectionState)

  // Track subscribed channels and their handlers
  const channelHandlers = useRef(new Map<string, (ablyMessage: Ably.Message) => void>())

  // Queue for pending subscription/unsubscription requests
  const messageQueue = useRef<{ type: "join" | "leave"; room: Room }[]>([])

  // Keep ref in sync with state to avoid stale closures in websocket callback
  const isPausedRef = useRef(isPaused)

  useEffect(() => {
    isPausedRef.current = isPaused
  }, [isPaused])

  const setupCandleBuilder = useCallback((intervalSec: number, lastCandle: Bar | undefined) => {
    const builder = new CandleBuilder(intervalSec)
    candleBuilderRef.current = builder
    candleIntervalSecRef.current = intervalSec

    if (lastCandle) {
      builder.setCandle(lastCandle)
    }
  }, [])

  useEffect(() => {
    subscriptionClient.setSetupCandleBuilder(setupCandleBuilder)
  }, [setupCandleBuilder])

  const handlePause = useCallback(() => {
    setIsPaused(true)
  }, [])

  const handleResume = useCallback(() => {
    tempTransactions.reverse().forEach((tx) => {
      actions.addTransaction(tx)
      updatePortfolioDataWithTx(tx, currentTokenAddress)
    })

    setTempTransactions([])
    setIsPaused(false)
  }, [tempTransactions, actions, updatePortfolioDataWithTx, currentTokenAddress])

  const onWSMessage = useCallback(
    (message: WebSocketMessage) => {
      if (isLoading) setIsLoading(false)

      if (!message.data) return

      const tokenAddress = message.room.split(":")[1]
      if (!tokenAddress) return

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
      } else if (isTokenMessage(message)) {
        const { data } = message

        if (data.token) {
          actions.updateTokenInfo(tokenAddress, { metadata: data.token } as Partial<TokenInfo>)
        }

        if (data.pool) {
          actions.updateTokenPool(tokenAddress, data.pool)
        }

        if (data.holders) {
          actions.updateHolders(tokenAddress, data.holders)
        }

        if (data.fees) {
          actions.updateTokenFees(tokenAddress, data.fees)
        }
      } else if (isPoolMessage(message)) {
        const { data } = message
        const builder = candleBuilderRef.current
        const intervalSec = candleIntervalSecRef.current
        if (!builder || !intervalSec) return

        let candleUpdated = false
        const pausedTxs: SpotTransaction[] = []

        if (data.stats) {
          actions.updateVolumeInsights(tokenAddress, data.stats)
        }

        for (const price of data.prices ?? []) {
          candleUpdated = builder.updatePrice(price.time, Number(price.price)) || candleUpdated
        }

        for (const tx of data.txs ?? []) {
          candleUpdated = builder.updateVolume(tx.time, tx.volume.usd) || candleUpdated

          if (isPausedRef.current) {
            pausedTxs.push(tx)
            break
          }

          actions.addTransaction(tx)

          updatePortfolioDataWithTx(tx, currentTokenAddress)
          break
        }

        if (data.events) {
          actions.addMarks(data.events)
        }

        if (pausedTxs.length > 0) {
          setTempTransactions((old) => [...pausedTxs, ...old])
        }

        if (candleUpdated) {
          const intervalString = INTERVAL_SEC_TO_STRING[intervalSec]
          if (!intervalString) return
          const latestCandle = builder.getCurrentCandle()
          if (latestCandle) {
            subscriptionClient.handleCandleUpdate(tokenAddress, intervalString, latestCandle)
          }
        }
      }
    },
    [actions, currentTokenAddress, favoriteAssets, isLoading, updatePortfolioDataWithTx]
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
          } else if (room.startsWith("pool:")) {
            wsMessage = {
              room: room as PoolRoom,
              type: "data",
              data: ablyMessage.data as PoolUpdate,
            }
          } else {
            wsMessage = {
              room: room as TokenRoom,
              type: "data",
              data: ablyMessage.data as TokenUpdate,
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
    if (connectionState === "connected") {
      processQueueOnWebsocketStateChange()
    }
  }, [connectionState, processQueueOnWebsocketStateChange])

  const removeFromQueue = useCallback((type: "join" | "leave", room: Room) => {
    const index = messageQueue.current.findIndex((msg) => msg.type === type && msg.room === room)
    if (index !== -1) messageQueue.current.splice(index, 1)
  }, [])

  const existsInQueue = useCallback((type: "join" | "leave", room: Room) => {
    return messageQueue.current.find((msg) => msg.type === type && msg.room === room)
  }, [])

  const subscribe = useCallback(
    (room: Room) => {
      if (connectionState === "connected") {
        return sendJsonMessage({ type: "join", room })
      }

      if (existsInQueue("join", room)) return

      removeFromQueue("leave", room)
      messageQueue.current.push({ type: "join", room })
    },
    [connectionState, sendJsonMessage, existsInQueue, removeFromQueue]
  )

  const unsubscribe = useCallback(
    (room: Room) => {
      if (connectionState === "connected") {
        return sendJsonMessage({ type: "leave", room })
      }

      removeFromQueue("join", room)
    },
    [connectionState, sendJsonMessage, removeFromQueue]
  )

  useEffect(() => {
    if (connectionState === "connected") {
      favoriteAssets.forEach((asset) => subscribe(`price:${asset.address}`))
    }

    return () => {
      favoriteAssets.forEach((asset) => unsubscribe(`price:${asset.address}`))
    }
  }, [connectionState, favoriteAssets, subscribe, unsubscribe])

  const contextValue = useMemo(
    () => ({
      isLoading,
      isPaused,
      subscribe,
      unsubscribe,
      pause: handlePause,
      resume: handleResume,
      setupCandleBuilder,
    }),
    [isLoading, isPaused, subscribe, handlePause, handleResume, unsubscribe, setupCandleBuilder]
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
