import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react"
import { useQueryClient } from "@tanstack/react-query"
import useWebSocket, { ReadyState } from "react-use-websocket"

import { useFavoriteAssets } from "./hooks"

import { EXECUTION_SOL_ADDRESS } from "~/app/swap/_components/Swap"

import { SpotTransaction } from "@shotgun/types/spot"
import { HoldersInfo, TokenInfo } from "@shotgun/types/trending"

import { env } from "~/env"

type WSMessageType = "join" | "joined" | "data" | "leave"

export type SpotWatchlist = Record<
  string,
  {
    denom: string
    price: number
    price_change: number
  }
>

type Pool = {
  type: "pool"
  market_cap: number
  liquidity: number
}

type Price = {
  type: "price"
  price: number
}

type PriceUpdate = {
  price: number
  price_change: number
  time: number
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
} & SpotTransaction

type TokenRoom = `token:${string}:${string}`
type PriceRoom = `price:${string}`
type Room = TokenRoom | PriceRoom

type DataRecord = Pool | Price | Metadata | Holders | Transaction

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

type WebSocketMessage = DataMessage | PriceMessage

// Type predicates
function isPriceMessage(data: WebSocketMessage): data is PriceMessage {
  return data.room.startsWith("price:")
}

function isDataMessage(data: WebSocketMessage): data is DataMessage {
  return !data.room.startsWith("price:")
}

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

  const queryClient = useQueryClient()

  const { sendJsonMessage, readyState, lastMessage } = useWebSocket(env.NEXT_PUBLIC_WS_URL, {
    shouldReconnect: () => true,
    reconnectInterval: 3000,
    reconnectAttempts: 10,
  })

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
      const tokenInfoQueryKey = ["token-info", { interval: "24h", token: tokenAddress }]
      const holdersInfoQueryKey = ["token-holders", { token: tokenAddress }]

      if (isPriceMessage(message)) {
        // TypeScript now knows this is a PriceMessage with PriceUpdate data
        const payload = message.data
        queryClient.setQueryData<SpotWatchlist>(["spot-watchlist"], (old) => {
          const asset = favoriteAssets.find((e) => e.address === tokenAddress)

          if (!tokenAddress) return

          return {
            ...old,
            [tokenAddress]: {
              denom: asset?.denom ?? "",
              price: payload.price,
              price_change: payload.price_change,
            },
          }
        })
      } else if (isDataMessage(message)) {
        // TypeScript now knows this is a DataMessage with DataRecord data
        const { data, type } = message

        switch (type) {
          case "joined": {
            break
          }
          case "data": {
            switch (data.type) {
              case "pool":
                queryClient.setQueryData<TokenInfo>(tokenInfoQueryKey, (old) => {
                  if (!old) return

                  return {
                    ...old,
                    pool: {
                      ...old.pool,
                      liquidity: data.liquidity,
                      market_cap: data.market_cap,
                    },
                  }
                })
                break
              case "price":
                queryClient.setQueryData<TokenInfo>(tokenInfoQueryKey, (old) => {
                  if (!old) return

                  return { ...old, pool: { ...old.pool, price: data.price } }
                })
                break
              case "metadata":
                queryClient.setQueryData<TokenInfo>(tokenInfoQueryKey, (old) => {
                  if (!old) return

                  return {
                    ...old,
                    metadata: {
                      address: old.metadata.address,
                      symbol: data.symbol ?? "",
                      name: data.name ?? "",
                      description: old.metadata.description,
                      image: data.image_url ?? "",
                      website: data.website ?? "",
                      twitter: data.twitter ?? "",
                      discord: data.discord ?? "",
                      decimals: old.metadata.decimals,
                      telegram: data.telegram ?? "",
                      migrated_time: old.metadata.migrated_time,
                      created_time: data.created_time ?? 0,
                    },
                  }
                })
                break
              case "holders":
                queryClient.setQueryData<HoldersInfo>(holdersInfoQueryKey, (old) => {
                  if (!old) return

                  return { ...old, holders: data.holders }
                })
                break
              case "transaction": {
                if (isPaused) {
                  setTempTransactions((old) => [data, ...old])
                  return
                }

                queryClient.setQueryData<SpotTransaction[]>(["token-trades"], (old) => {
                  if (!old) return

                  return [data, ...old].slice(0, 50)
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
      }
    },
    [favoriteAssets, isLoading, isPaused, queryClient]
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

export const useWebsocketClient = () => {
  const context = useContext(WebSocketClientContext)

  if (!context) {
    throw new Error("useWebsocketClient must be used within a WebSocketClientContext")
  }

  return context
}

export default useWebsocketClient
