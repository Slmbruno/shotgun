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
import { useAblyConnectionStore, useWatchlistStore } from "@shotgun/zustand"

import { Candle, CandleBuilder } from "~/app/trade/spot/CandleBuilder"
import {
  INTERVAL_SEC_TO_STRING,
  INTERVAL_STRING_TO_SEC,
  SHOTGUN_RESOLUTIONS,
} from "~/app/trade/spot/utils"
import useSpotTradingStore from "./useSpotTradingStore"

const enum WSMsgType {
  JOIN = "join",
  DATA = "data",
  LEAVE = "leave",
}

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
  stats: Partial<PoolStats> | undefined
  holders: Partial<HoldersInfo> | undefined
  fees: Partial<TokenFees> | undefined
  holdings: Record<string, number> | undefined
}

type PoolUpdate = {
  pool: Partial<Pool> | undefined
  prices: PoolPrice[] | undefined
  txs: SpotTransaction[] | undefined
  events: Event[] | undefined
}

type TokenMessage = {
  room: TokenRoom
  type: WSMsgType
  data: TokenUpdate | null
}

type PriceMessage = {
  room: PriceRoom
  type: WSMsgType
  data: Partial<PriceUpdate> | null
}

type PoolMessage = {
  room: PoolRoom
  type: WSMsgType
  data: PoolUpdate | null
}

type EventMessage = {
  room: EventRoom
  type: WSMsgType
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

  private sendMessage: ((message: { type: WSMsgType; room: Room }) => void) | null = null
  private setupCandleBuilder: ((intervalSec: number, lastCandle: Bar | undefined) => void) | null =
    null
  setWebSocketSender(sender: (message: { type: WSMsgType; room: Room }) => void) {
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
      this.sendMessage({ type: WSMsgType.JOIN, room: poolRoom })
    }
  }

  private unsubscribePoolRoom(poolRoom: PoolRoom) {
    if (this.sendMessage) {
      this.sendMessage({ type: WSMsgType.LEAVE, room: poolRoom })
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
  isPaused: boolean
  pause: () => void
  resume: () => void
  subscribe: (room: Room) => void
  unsubscribe: (room: Room) => void
  setupCandleBuilder: (intervalSec: number, lastCandle: Bar | undefined) => void
} | null>(null)

/**
 * Ably WebSocket Action Codes
 *
 * 0  HEARTBEAT     Keep-alive ping from server
 * 1  ACK           Acknowledge a received message (positive)
 * 2  NACK          Negative acknowledgment (error)
 * 3  CONNECT       Client initiates connection
 * 4  CONNECTED     Server response to CONNECT
 * 5  DISCONNECT    Client initiates disconnection
 * 6  DISCONNECTED  Server sends disconnection notice
 * 7  CLOSE         Client closes the connection
 * 8  CLOSED        Server confirms connection closed
 * 9  ERROR         Server sends an error message
 * 10 ATTACH        Client attaches to a channel
 * 11 ATTACHED      Server confirms channel attached
 * 12 DETACH        Client detaches from a channel
 * 13 DETACHED      Server confirms channel detached
 * 14 PRESENCE      Presence message on a channel
 * 15 MESSAGE       Channel message (publish/subscribe)
 * 16 SYNC          Used to synchronize channel state
 * 17 AUTH          Authentication-related operation
 */

export const WebSocketClientProvider = ({ children }: { children: React.ReactNode }) => {
  const [isPaused, setIsPaused] = useState(false)
  const [tempTransactions, setTempTransactions] = useState<SpotTransaction[]>([])

  const watchlistTokens = useWatchlistStore((s) => s.tokens)
  const transactions = useSpotTradingStore((s) => s.transactions)
  const actions = useSpotTradingStore((s) => s.actions)
  const currentTokenAddress = useSpotTradingStore((s) => s.currentTokenAddress)
  const { updatePrice: updateWatchlistPrice } = useWatchlistStore((s) => s.actions)
  const { updatePortfolioDataWithTx } = useWalletBalancesStore((s) => s.actions)

  const isPausedRef = useRef(isPaused)
  const watchlistTokensRef = useRef(watchlistTokens)
  const transactionsRef = useRef(transactions)
  const candleIntervalSecRef = useRef<number | null>(null)
  const candleBuilderRef = useRef<CandleBuilder | null>(null)
  const channelHandlers = useRef(new Map<string, (ablyMessage: Ably.Message) => void>())
  const messageQueue = useRef<{ type: WSMsgType; room: Room }[]>([])

  const client = useAbly()
  const connectionState = useAblyConnectionStore((s) => s.connectionState)

  const setupCandleBuilder = useCallback((intervalSec: number, lastCandle: Bar | undefined) => {
    const builder = new CandleBuilder(intervalSec)
    candleBuilderRef.current = builder
    candleIntervalSecRef.current = intervalSec

    if (lastCandle) {
      builder.setCandle(lastCandle)
    }
  }, [])

  useEffect(() => {
    watchlistTokensRef.current = watchlistTokens
  }, [watchlistTokens])

  useEffect(() => {
    transactionsRef.current = transactions
  }, [transactions])

  const addTX = useCallback(
    (tx: SpotTransaction) => {
      if (transactionsRef.current.find((t) => t.tx === tx.tx)) return

      actions.addTransaction(tx)
      updatePortfolioDataWithTx(tx, currentTokenAddress)
    },
    [actions, updatePortfolioDataWithTx, currentTokenAddress]
  )

  const handlePause = useCallback(() => {
    setIsPaused(true)
  }, [])

  const handleResume = useCallback(() => {
    tempTransactions.reverse().forEach((tx) => addTX(tx))
    setTempTransactions([])
    setIsPaused(false)
  }, [tempTransactions, addTX])

  const onTokenUpdateCallback = useCallback(
    (tokenAddress: string, data: TokenUpdate) => {
      actions.updateTokenInfo(tokenAddress, { metadata: data.token } as Partial<TokenInfo>)
      actions.updateTokenPool(tokenAddress, data.pool)
      actions.updateHolders(tokenAddress, data.holders)
      actions.updateTokenFees(tokenAddress, data.fees)
      actions.updateVolumeInsights(tokenAddress, data.stats)
    },
    [actions]
  )

  const onPoolUpdateCallback = useCallback(
    (tokenAddress: string, data: PoolUpdate) => {
      const builder = candleBuilderRef.current
      const intervalSec = candleIntervalSecRef.current

      if (!builder || !intervalSec) return

      let candleUpdated = false

      for (const price of data.prices ?? []) {
        candleUpdated = builder.updatePrice(price.time, Number(price.price)) || candleUpdated
      }

      const pausedTxs: SpotTransaction[] = []

      for (const tx of data.txs ?? []) {
        candleUpdated = builder.updateVolume(tx.time, tx.volume.usd) || candleUpdated

        if (isPausedRef.current) {
          pausedTxs.push(tx)
          continue
        }
        if (tx.wallet === "5jPiGuu2gPMcqnQVeKMFeg6GEHxpiqfZPWD7QRFGrbf4") {
          console.log("[USER TX FOUND]:", tx)
        }
        addTX(tx)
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
    },
    [actions, addTX]
  )

  const onPriceUpdateCallback = useCallback(
    (tokenAddress: string, data: Partial<PriceUpdate>) => {
      const asset = watchlistTokensRef.current.find((e) => e.address === tokenAddress)

      if (asset) {
        updateWatchlistPrice(tokenAddress, {
          price: data.price,
          price_change: data.price_change_24h,
        })
      }
    },
    [updateWatchlistPrice]
  )

  const sendJsonMessage = useCallback(
    (message: { type: WSMsgType; room: Room }) => {
      const channelName = message.room

      switch (message.type) {
        case WSMsgType.JOIN: {
          if (channelHandlers.current.has(channelName)) return

          const channel = client.channels.get(channelName)

          const messageHandler = (ablyMessage: Ably.Message) => {
            let wsMessage: WebSocketMessage

            if (channelName.startsWith("price:")) {
              wsMessage = {
                room: channelName as PriceRoom,
                type: WSMsgType.DATA,
                data: ablyMessage.data as PriceUpdate,
              }
            } else if (channelName.startsWith("pool:")) {
              wsMessage = {
                room: channelName as PoolRoom,
                type: WSMsgType.DATA,
                data: ablyMessage.data as PoolUpdate,
              }
            } else {
              wsMessage = {
                room: channelName as TokenRoom,
                type: WSMsgType.DATA,
                data: ablyMessage.data as TokenUpdate,
              }
            }

            if (!wsMessage.data) return

            const tokenAddress = message.room.split(":")[1]

            if (!tokenAddress) return

            if (isPriceMessage(wsMessage)) {
              onPriceUpdateCallback(tokenAddress, wsMessage.data)
            } else if (isTokenMessage(wsMessage)) {
              onTokenUpdateCallback(tokenAddress, wsMessage.data)
            } else if (isPoolMessage(wsMessage)) {
              onPoolUpdateCallback(tokenAddress, wsMessage.data)
            }
          }

          // Store the handler reference for proper cleanup
          channelHandlers.current.set(channelName, messageHandler)
          void channel.subscribe(messageHandler)

          break
        }
        case WSMsgType.LEAVE: {
          const handler = channelHandlers.current.get(channelName)

          if (!handler) return

          const channel = client.channels.get(channelName)
          channelHandlers.current.delete(channelName)

          channel.unsubscribe(handler)

          // Only detach if no other handlers are using this channel
          // and avoid immediate detach to prevent conflicts
          setTimeout(() => {
            if (channel.state === "attached" && !channelHandlers.current.has(channelName)) {
              void channel.detach()
            }
          }, 100)
          break
        }
        default:
          break
      }
    },
    [client.channels, onPoolUpdateCallback, onPriceUpdateCallback, onTokenUpdateCallback]
  )

  // Keep ref in sync with state to avoid stale closures in websocket callback
  useEffect(() => {
    isPausedRef.current = isPaused
  }, [isPaused])

  useEffect(() => {
    subscriptionClient.setSetupCandleBuilder(setupCandleBuilder)
  }, [setupCandleBuilder])

  useEffect(() => {
    subscriptionClient.setWebSocketSender(sendJsonMessage)
  }, [sendJsonMessage])

  useEffect(() => {
    if (connectionState !== "connected") return

    const processQueue = () => {
      if (!messageQueue.current.length) return

      const queue = [...messageQueue.current]
      messageQueue.current = []

      queue.forEach((message) => sendJsonMessage(message))
    }

    processQueue()
  }, [connectionState, sendJsonMessage])

  const removeFromQueue = useCallback((type: WSMsgType, room: Room) => {
    const index = messageQueue.current.findIndex((msg) => msg.type === type && msg.room === room)
    if (index !== -1) messageQueue.current.splice(index, 1)
  }, [])

  const existsInQueue = useCallback((type: WSMsgType, room: Room) => {
    return messageQueue.current.find((msg) => msg.type === type && msg.room === room)
  }, [])

  const subscribe = useCallback(
    (room: Room) => {
      if (connectionState === "connected") {
        return sendJsonMessage({ type: WSMsgType.JOIN, room })
      }

      if (existsInQueue(WSMsgType.JOIN, room)) return

      removeFromQueue(WSMsgType.LEAVE, room)
      messageQueue.current.push({ type: WSMsgType.JOIN, room })
    },
    [connectionState, sendJsonMessage, existsInQueue, removeFromQueue]
  )

  const unsubscribe = useCallback(
    (room: Room) => {
      if (connectionState === "connected") {
        return sendJsonMessage({ type: WSMsgType.LEAVE, room })
      }

      removeFromQueue(WSMsgType.JOIN, room)
    },
    [connectionState, sendJsonMessage, removeFromQueue]
  )

  useEffect(() => {
    if (connectionState === "connected") {
      watchlistTokensRef.current.forEach((asset) => subscribe(`price:${asset.address}`))
    }

    return () => {
      watchlistTokensRef.current.forEach((asset) => unsubscribe(`price:${asset.address}`))
    }
  }, [connectionState, subscribe, unsubscribe])

  const contextValue = useMemo(
    () => ({
      isPaused,
      subscribe,
      unsubscribe,
      pause: handlePause,
      resume: handleResume,
      setupCandleBuilder,
    }),
    [isPaused, subscribe, handlePause, handleResume, unsubscribe, setupCandleBuilder]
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
