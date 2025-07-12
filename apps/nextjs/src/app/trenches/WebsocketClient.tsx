import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react"
import { useQueryClient } from "@tanstack/react-query"
import useWebSocket, { ReadyState } from "react-use-websocket"

import { TrenchData } from "@shotgun/types/trenches"
import { CurveStatus } from "@shotgun/types/trending"

import { env } from "~/env"

type WebSocketMessage =
  | {
      room: string
      type: "data"
      data: TrenchData[]
    }
  | {
      room: string
      type: "joined"
      data: TrenchData[]
    }

const WebSocketClientContext = createContext<{
  isLoading: boolean
  readyState: ReadyState
  isPaused: CurveStatus | null
  pause: (trenchType: CurveStatus) => void
  resume: () => void
} | null>(null)

export const WebSocketClientProvider = ({ children }: { children: React.ReactNode }) => {
  const [isLoading, setIsLoading] = useState(true)
  const [isPaused, setIsPaused] = useState<CurveStatus | null>(null)
  const [tempTrenches, setTempTrenches] = useState<Record<string, TrenchData>>({})

  const queryClient = useQueryClient()

  const { sendJsonMessage, readyState, lastMessage } = useWebSocket(env.NEXT_PUBLIC_WS_URL, {
    shouldReconnect: () => true,
    reconnectInterval: 3000,
    reconnectAttempts: 10,
  })

  const handlePause = useCallback((trenchType: CurveStatus) => {
    setIsPaused(trenchType)
  }, [])

  const handleResume = useCallback(() => {
    queryClient.setQueryData<Record<string, TrenchData>>(["trenches"], (old) => {
      return {
        ...old,
        ...tempTrenches,
      }
    })
    setTempTrenches({})
    setIsPaused(null)
  }, [queryClient, tempTrenches])

  const onWSMessage = useCallback(
    (data: WebSocketMessage) => {
      if (isLoading) setIsLoading(false)

      const { data: payload, type } = data

      switch (type) {
        case "joined": {
          const trenches: Record<string, TrenchData> = {}
          payload.forEach((token) => (trenches[token.token_address] = token))
          queryClient.setQueryData(["trenches"], trenches)
          break
        }
        case "data": {
          const pausedItems: Record<string, TrenchData> = {}
          const newTempTrenches: Record<string, TrenchData> = {}
          const regularItems: Record<string, TrenchData> = {}

          // Process all items in the array
          payload.forEach((item) => {
            if (isPaused && item.curve_status === isPaused) {
              pausedItems[item.token_address] = item
            } else {
              regularItems[item.token_address] = item
            }
          })

          // Handle paused items
          if (Object.keys(pausedItems).length > 0) {
            queryClient.setQueryData<Record<string, TrenchData>>(["trenches"], (old) => {
              if (!old) return

              const updates: Record<string, TrenchData> = {}

              Object.entries(pausedItems).forEach(([tokenAddress, item]) => {
                if (!old[tokenAddress]) {
                  newTempTrenches[tokenAddress] = item
                } else {
                  updates[tokenAddress] = item
                }
              })

              if (Object.keys(newTempTrenches).length > 0) {
                setTempTrenches((prev) => ({ ...prev, ...newTempTrenches }))
              }

              return Object.keys(updates).length > 0 ? { ...old, ...updates } : old
            })
          }

          // Handle regular items
          if (Object.keys(regularItems).length > 0) {
            queryClient.setQueryData<Record<string, TrenchData>>(["trenches"], (old) => {
              if (!old) return regularItems

              return { ...old, ...regularItems }
            })
          }

          break
        }
        default:
          console.error("Unknown message type:", type)
          break
      }
    },
    [isLoading, queryClient, isPaused]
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

  useEffect(() => {
    if (readyState === ReadyState.OPEN) {
      sendJsonMessage({
        type: "join",
        room: "trenches",
      })
    }
  }, [readyState, sendJsonMessage])

  const contextValue = useMemo(
    () => ({
      isLoading,
      readyState,
      isPaused,
      pause: handlePause,
      resume: handleResume,
    }),
    [isLoading, readyState, handlePause, handleResume, isPaused]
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
