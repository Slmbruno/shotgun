import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react"
import { useQueryClient } from "@tanstack/react-query"
import useWebSocket, { ReadyState } from "react-use-websocket"

import { TokenInfo } from "node_modules/@shotgun/hooks/src/trade/useGetTokenInfo"
import { SpotTransaction } from "node_modules/@shotgun/hooks/src/trade/useTokenTradesQuery"

type WSMessageType = "join" | "joined" | "data" | "leave"

type Pool = {
  type: "pool"
  market_cap: number
  liquidity: number
}

type Price = {
  type: "price"
  price: number
}

type Metadata = {
  type: "metadata"
  symbol: string | null
  name: string | null
  image_url: string | null
  created_time: number | null
  discord: string | null
  twitter: string | null
  telegram: string | null
  website: string | null
}

type Holders = {
  type: "holders"
  holders: number
}

type Transaction = {
  type: "transaction"
  hash: string
  kind: string
  amount: number
  volume: number
  price: number
  wallet: string
  time: number
  program: string
}

type Room = `token:${string}` | `candles:${string}:${string}:${string}` | "trenches"

type DataRecord = Pool | Price | Metadata | Holders | Transaction

type WebSocketMessage = {
  room: Room
  type: WSMessageType
  data: DataRecord | null
}

const WebSocketClientContext = createContext<{
  isLoading: boolean
  isPaused: boolean
  readyState: ReadyState
  pause: () => void
  resume: () => void
  subscribe: (room: Room) => void
} | null>(null)

// TODO: merge with trenches websocket client
export const WebSocketClientProvider = ({ children }: { children: React.ReactNode }) => {
  const [isPaused, setIsPaused] = useState(false)
  const [isLoading, setIsLoading] = useState(true)

  const [tempTransactions, setTempTransactions] = useState<Record<string, SpotTransaction>>({})

  const queryClient = useQueryClient()

  const { sendJsonMessage, readyState, lastMessage } = useWebSocket(
    "wss://soltracker.pulsar.finance/ws",
    {
      shouldReconnect: () => true,
      reconnectInterval: 3000,
      reconnectAttempts: 10,
    }
  )

  const handlePause = useCallback(() => {
    setIsPaused(true)
  }, [])

  const handleResume = useCallback(() => {
    queryClient.setQueryData<Record<string, SpotTransaction>>(["token-trades"], (old) => {
      return { ...old, ...tempTransactions }
    })
    setTempTransactions({})
    setIsPaused(false)
  }, [queryClient, tempTransactions])

  const onWSMessage = useCallback(
    (data: WebSocketMessage) => {
      if (isLoading) setIsLoading(false)

      const { data: payload, type } = data

      if (!payload) return
      const tokenAddress = data.room.split(":")[1]
      const tokenInfoQueryKey = ["token-info", { timeframe: "1m", token: tokenAddress }]

      switch (type) {
        case "joined": {
          break
        }
        case "data": {
          switch (payload.type) {
            case "pool":
              queryClient.setQueryData<TokenInfo>(tokenInfoQueryKey, (old) => {
                if (!old) return
                return { ...old, pool: { ...old.pool, ...payload } }
              })
              break
            case "price":
              queryClient.setQueryData<TokenInfo>(tokenInfoQueryKey, (old) => {
                if (!old) return
                return { ...old, stats: { ...old.stats, ...payload } }
              })
              break
            case "metadata":
              queryClient.setQueryData<TokenInfo>(tokenInfoQueryKey, (old) => {
                if (!old) return

                return {
                  ...old,
                  metadata: {
                    symbol: payload.symbol ?? "",
                    name: payload.name ?? "",
                    description: old.metadata.description,
                    image: payload.image_url ?? "",
                    website: payload.website ?? "",
                    twitter: payload.twitter ?? "",
                    discord: payload.discord ?? "",
                    decimals: old.metadata.decimals,
                    telegram: payload.telegram ?? "",
                    created_time: payload.created_time ?? 0,
                  },
                }
              })
              break
            case "holders":
              queryClient.setQueryData<TokenInfo>(tokenInfoQueryKey, (old) => {
                if (!old) return

                return { ...old, stats: { ...old.stats, ...payload } }
              })
              break
            case "transaction": {
              const tokenAddress = data.room.split(":")[1]

              const newTrade: SpotTransaction = {
                tx: payload.hash,
                amount: payload.amount,
                price_usd: payload.price,
                volume: payload.volume,
                volume_sol: payload.volume,
                type: payload.kind as "buy" | "sell",
                wallet: payload.wallet,
                time: payload.time,
                program: payload.program,
                pools: [],
              }

              if (isPaused) {
                setTempTransactions((old) => ({ ...old, [payload.hash]: newTrade }))
                return
              }

              queryClient.setQueryData<{
                trades: SpotTransaction[]
                next_cursor: string
                has_next_page: boolean
              }>(["token-trades", tokenAddress], (old) => {
                if (!old) return

                return {
                  ...old,
                  trades: [newTrade, ...old.trades],
                }
              })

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
    },
    [isLoading, isPaused, queryClient]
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

  const contextValue = useMemo(
    () => ({
      isLoading,
      isPaused,
      readyState,
      subscribe,
      pause: handlePause,
      resume: handleResume,
    }),
    [isLoading, isPaused, readyState, subscribe, handlePause, handleResume]
  )

  return (
    <WebSocketClientContext.Provider value={contextValue}>
      {children}
    </WebSocketClientContext.Provider>
  )
}

export const useWebsocketClient = () => {
  const context = useContext(WebSocketClientContext)

  if (!context) {
    throw new Error("useWebsocketClient must be used within a WebSocketClientContext")
  }

  return context
}

export default useWebsocketClient
